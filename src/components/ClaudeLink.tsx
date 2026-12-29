import { isDesktop, openClaude } from '../platform'

const URL_CLAUDE = 'https://claude.ai/new'

/** claude.ai as a link: on desktop the app asks the system to open the default browser. */
export default function ClaudeLink() {
  if (!isDesktop()) return <a href={URL_CLAUDE} target="_blank" rel="noreferrer">claude.ai</a>
  return <a href={URL_CLAUDE} onClick={(e) => { e.preventDefault(); void openClaude() }}>claude.ai</a>
}
