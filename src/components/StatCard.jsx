
import { TrendingUp } from "lucide-react";

function StatCard({ title, value, change, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div>
          <p className="stat-title">{title}</p>
          <h2 className="stat-value">{value}</h2>
        </div>

        <div className="stat-icon">
          {Icon && <Icon size={24} />}
        </div>
      </div>

      <div className="stat-card-bottom">
        <span className="stat-change">
          <TrendingUp size={15} />
          {change}
        </span>
        <span className="stat-period">vs last month</span>
      </div>
    </div>
  );
}

export default StatCard;
