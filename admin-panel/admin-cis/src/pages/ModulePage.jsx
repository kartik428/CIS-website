
import { useLocation } from "react-router-dom";

const moduleNames = {
  packages: "Packages Management",
  products: "Products Management",
  services: "Services Management",
  gallery: "Gallery Management",
  enquiries: "Customer Enquiries",
  content: "Website Content Management",
  settings: "Settings",
};

const ModulePage = () => {
  const location = useLocation();
  const currentModule = location.pathname.split("/").pop();
  const title = moduleNames[currentModule] || "Management";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {title}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage your {currentModule} from here.
        </p>
      </div>

      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <h2 className="text-lg font-semibold text-slate-800">
          {title}
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          This section is ready for development.
        </p>
      </div>
    </div>
  );
};

export default ModulePage;
