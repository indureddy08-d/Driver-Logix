import "../dlx-design.css";
import DriverSidebar from "./DriverSidebar";

export default function DriverLayout({ children, pageTitle, subtitle, topbarRight }) {
  return (
    <div className="dlx-layout">
      <DriverSidebar />
      <div className="dlx-main">
        {pageTitle && (
          <div className="dlx-topbar">
            <div>
              <div className="dlx-topbar-title">{pageTitle}</div>
              {subtitle && <div className="dlx-topbar-sub">{subtitle}</div>}
            </div>
            {topbarRight && (
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {topbarRight}
              </div>
            )}
          </div>
        )}
        <div className="dlx-content">{children}</div>
      </div>
    </div>
  );
}
