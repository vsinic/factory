import { useMagasin } from '../etat/magasin'

export function Messages() {
  const messages = useMagasin(s => s.messages)
  return <div className="messages" role="status">{messages.map(m => <p key={m.id}>{m.texte}</p>)}</div>
}
