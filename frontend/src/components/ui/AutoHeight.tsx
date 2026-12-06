import React, { PropsWithChildren, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface Props extends PropsWithChildren {
  className?: string;
}

const AutoHeight: React.FC<Props> = ({ className, children }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const observer = new ResizeObserver(() => setHeight(content.offsetHeight));
    observer.observe(content);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      style={{ height }}
      className="overflow-y-clip transition-[height] duration-300 ease-out motion-reduce:transition-none"
    >
      <div ref={contentRef} className={cn("flow-root", className)}>
        {children}
      </div>
    </div>
  );
};

export default AutoHeight;
