import { type ReactNode, useEffect, useState } from "react";

/** A picked picture, drawn from the file itself. `instead` stands there for one the browser cannot draw. Never exported from the package. */
export function FilePicture({
  file,
  size,
  instead = null,
  children = (img) => img,
}: {
  file: File;
  size?: number;
  instead?: ReactNode;
  children?: (img: ReactNode) => ReactNode;
}) {
  const [seen, setSeen] = useState<{ of: File; url: string | null }>();
  useEffect(() => {
    const url =
      file.type.startsWith("image/") && typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : null;
    setSeen({ of: file, url });
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [file]);
  // Until it is drawn, and for one moment after another file took this place, its room alone: nothing of the one before.
  if (seen?.of !== file) return file.type.startsWith("image/") ? children(null) : <>{instead}</>;
  return seen.url ? (
    children(<img src={seen.url} alt="" width={size} height={size} onError={() => setSeen({ of: file, url: null })} />)
  ) : (
    <>{instead}</>
  );
}
