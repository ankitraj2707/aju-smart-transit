import L from "leaflet";

export const createBusIcon = (
  busNumber = "BUS",
  heading = 0,
  isStale = false,
) => {
  const bg = isStale ? "#64748b" : "#2563eb";
  const ring = isStale ? "rgba(100,116,139,0.25)" : "rgba(37,99,235,0.3)";

  return L.divIcon({
    className: "aju-bus-marker",
    html: `
      <div style="
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        transform: translate(-50%, -50%);
      ">
        <div style="
          width: 34px;
          height: 34px;
          border-radius: 9999px;
          background: ${bg};
          border: 2px solid #ffffff;
          box-shadow: 0 0 0 6px ${ring}, 0 4px 10px rgba(0,0,0,0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-size: 11px;
          font-weight: 700;
          transform: rotate(${heading}deg);
        ">
          ▲
        </div>
        <span style="
          margin-top: 3px;
          padding: 1px 6px;
          border-radius: 6px;
          background: rgba(15, 23, 42, 0.9);
          color: #f8fafc;
          font-size: 10px;
          font-weight: 600;
          white-space: nowrap;
        ">${busNumber}</span>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
};

export const createStopIcon = (order) =>
  L.divIcon({
    className: "aju-stop-marker",
    html: `
      <div style="
        width: 24px;
        height: 24px;
        border-radius: 9999px;
        background: #0f172a;
        border: 2px solid #38bdf8;
        color: #f8fafc;
        font-size: 11px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 6px rgba(0,0,0,0.35);
      ">${order ?? "•"}</div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

export const createStudentPinIcon = (type = "pickup") => {
  const color = type === "pickup" ? "#10b981" : "#f59e0b";
  const label = type === "pickup" ? "P" : "D";
  return L.divIcon({
    className: "aju-student-pin",
    html: `
      <div style="
        width: 22px;
        height: 22px;
        border-radius: 6px;
        background: ${color};
        border: 2px solid #ffffff;
        color: #ffffff;
        font-size: 11px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      ">${label}</div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
};
