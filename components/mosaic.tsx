import { Photo } from "./photo";

export function Mosaic({ photos, eager = true }: { photos: string[]; eager?: boolean }) {
  const shown = photos.slice(0, 3);
  return (
    <div className={`mosaic ${["", "one", "pair", ""][shown.length]}`}>
      {shown.map((id, i) => <div className="frame" key={id}><Photo id={id} eager={eager && i === 0} sizes={i === 0 ? "(max-width: 760px) 100vw, 66vw" : "(max-width: 760px) 50vw, 33vw"} /></div>)}
    </div>
  );
}
