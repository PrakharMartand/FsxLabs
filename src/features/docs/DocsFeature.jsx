import { DocsLayout } from '../../components/docs'
import { docsSections } from '../../data/docs'

export default function DocsFeature() {
  return <DocsLayout sections={docsSections} />
}
