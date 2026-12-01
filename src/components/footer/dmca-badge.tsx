/** Link only: a configured certificate never loads remote media or scripts. */
export default function DmcaBadge() {
  const id = process.env.DMCA_BADGE_ID;
  if (!id || !/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id)) return null;
  return <a href={`https://www.dmca.com/Protection/Status.aspx?ID=${id}`} title="DMCA.com Protection Status" target="_blank" rel="noopener noreferrer">DMCA protection status</a>;
}
