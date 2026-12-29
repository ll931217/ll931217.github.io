import { useEffect, useState } from "react";

const taipeiTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Taipei",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export default function Availability() {
  const [time, setTime] = useState(() => taipeiTime.format());

  useEffect(() => {
    let timer: number;

    function update() {
      window.clearTimeout(timer);
      if (document.hidden) return;

      const now = Date.now();
      setTime(taipeiTime.format(now));
      timer = window.setTimeout(update, 60_000 - (now % 60_000));
    }

    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <span>
      available — taiwan,{" "}
      <time dateTime={time} title="Taiwan local time (UTC+8)" className="tabular-nums">
        {time}
      </time>
    </span>
  );
}
