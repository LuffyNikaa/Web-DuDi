interface StatistikCardProps {
  title: string;
  value: number;
  color: "blue" | "green" | "yellow" | "red";
  icon?: React.ReactNode;
}

const colorMap = {
  blue: "bg-blue-100 text-blue-700 border-blue-200",
  green: "bg-green-100 text-green-700 border-green-200",
  yellow: "bg-yellow-100 text-yellow-700 border-yellow-200",
  red: "bg-red-100 text-red-700 border-red-200",
};

export default function StatistikCard({ title, value, color, icon }: StatistikCardProps) {
  return (
    <div className={`p-5 rounded-xl border ${colorMap[color]} transition-all hover:shadow-md`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-80">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
        </div>
        {icon && <div className="text-2xl opacity-60">{icon}</div>}
      </div>
    </div>
  );
}