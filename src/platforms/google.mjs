import { isDeepStrictEqual } from 'node:util';

const googlePlatforms = ['antigravity', 'gemini-cli'];
const reviewerTools = {
  antigravity: ['read_file', 'send_message'],
  'gemini-cli': ['read_file', 'grep_search', 'glob', 'list_directory'],
};
const agModels = ['inherit', 'flash_lite', 'flash', 'pro'];
const agDefaults = { luna: 'flash_lite', simple: 'flash', terra: 'pro', sol: 'pro', reviewer: 'pro' };

export function googleRoleMetadata(adapter, key, role, model) {
  if (!googlePlatforms.includes(adapter.id)) return null;
  return {
    name: adapter.roleName(key), description: role.description, model,
    ...(adapter.id === 'antigravity' ? {
      mainAgent: false, subagent: true,
      tools: key === 'reviewer' ? reviewerTools.antigravity : ['read_file', 'edit_file', 'write_file', 'run_command', 'send_message'],
    } : { kind: 'local', ...(key === 'reviewer' ? { tools: reviewerTools['gemini-cli'] } : {}) }),
  };
}

export function validateGoogleRole(adapter, key, metadata) {
  if (adapter.id === 'antigravity' && (metadata.mainAgent !== false || metadata.subagent !== true)) throw new Error('Antigravity role must be a subagent, not a primary agent.');
  if (adapter.id === 'gemini-cli' && metadata.kind !== 'local') throw new Error('Gemini role must be local.');
  if (key === 'reviewer' && !isDeepStrictEqual(metadata.tools, reviewerTools[adapter.id])) throw new Error('Reviewer tool restrictions differ from the installed contract.');
}

// A serializable proposal only. The controller checks the actual exposed schema
// and permissions before issuing either native tool call.
export function nativeDispatch({ adapter, key, role, instructions, employeeInstructions, prompt, model, workspace, typeName }) {
  if (!googlePlatforms.includes(adapter.id)) {
    if ([prompt, model, workspace, typeName].some(value => value !== undefined)) throw new Error('Native dispatch options are only supported for antigravity and gemini-cli.');
    return undefined;
  }
  if (prompt !== undefined && (typeof prompt !== 'string' || !prompt.trim())) throw new Error('Native dispatch prompt must be nonempty.');
  const task = prompt ?? '<Controller supplies owned scope, context and acceptance before dispatch>';
  const common = { dispatched: false, runtimeVerified: false, ready: prompt !== undefined, schemaVerification: 'required-in-client', requiredInput: prompt === undefined ? ['prompt'] : [] };
  if (adapter.id === 'gemini-cli') {
    if (workspace !== undefined || typeName !== undefined) throw new Error('Gemini CLI has no Antigravity Workspace or TypeName contract.');
    if (model !== undefined) throw new Error('Select Gemini subagent models in --models at installation; invocation does not bind a model.');
    const assignment = `${employeeInstructions}\n\nTask:\n${task}`;
    return { ...common, mode: 'native-agent', requestedModel: role.model,
      call: { tool: 'invoke_agent', arguments: { agent_name: role.name, prompt: assignment } },
      legacyCall: { tool: role.name, arguments: { query: assignment } },
      requirement: 'Use only the call supported by the running Gemini CLI: current unified invoke_agent, or the legacy named agent tool. Verify the discovered role and effective tools/model first.' };
  }
  const selectedModel = model ?? (role.model === 'inherit' ? agDefaults[key] : role.model);
  if (!agModels.includes(selectedModel)) throw new Error(`Antigravity dynamic Model must be ${agModels.join(', ')}.`);
  if (workspace !== undefined && !['inherit', 'branch', 'share'].includes(workspace)) throw new Error('Antigravity Workspace must be inherit, branch or share.');
  const selectedType = typeName ?? role.name;
  if (typeof selectedType !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(selectedType)) throw new Error('Invalid Antigravity TypeName.');
  const builtin = ['self', 'research', 'browser'].includes(selectedType);
  if (key === 'reviewer' && builtin) throw new Error('Reviewer requires a custom definition with write and MCP tools disabled; a builtin TypeName cannot establish this control.');
  return { ...common, mode: builtin ? 'builtin' : 'define-and-invoke', requestedModel: selectedModel,
    ...(builtin ? {} : { define: { tool: 'define_subagent', arguments: {
      Name: selectedType, Description: `${role.name}: scoped Jarvis ${key} execution`, SystemPrompt: instructions,
      Model: selectedModel, EnableWriteTools: key !== 'reviewer', EnableMCPTools: false, EnableSubagentTools: false,
    } } }),
    call: { tool: 'invoke_subagent', arguments: { Subagents: [{ TypeName: selectedType, Role: `Jarvis ${key} executor`, Prompt: builtin ? `${instructions}\n\nTask:\n${task}` : task, Model: selectedModel, Workspace: workspace ?? 'inherit' }] } },
    reviewerControl: key === 'reviewer' ? 'define_subagent.EnableWriteTools=false; EnableMCPTools=false; runtime verification required' : undefined,
    requirement: 'Verify actual invoke_subagent/define_subagent schema before calling. Some Antigravity harnesses hide Model or use snake_case definition fields. Preserve the requested model through a supported binding; otherwise block this dispatch. Never translate Plan/Execute or model tiers into effort, Fast, or a filesystem sandbox.',
  };
}
