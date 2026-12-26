
import { useLocation, Link } from "react-router-dom";
import {
  Package,
  Camera,
  Wrench,
  Images,
  MessageSquare,
  Settings,
  FileText,
  Layers,
  Construction,
  ArrowLeft,
  Code2,
  Sparkles,
} from "lucide-react";

const moduleConfig = {
  packages: {
    title: "Packages Management",
    description: "Create and manage your CCTV installation packages.",
    icon: Package,
  },
  products: {
    title: "Products Management",
    description: "Manage products, pricing and product information.",
    icon: Camera,
  },
  services: {
    title: "Services Management",
    description: "Manage your business services and offerings.",
    icon: Wrench,
  },
  gallery: {
    title: "Gallery Management",
    description: "Organize and manage your website gallery.",
    icon: Images,
  },
  enquiries: {
    title: "Customer Enquiries",
    description: "Manage customer enquiries and communication.",
    icon: MessageSquare,
  },
  content: {
    title: "Website Content Management",
    description: "Manage the content displayed across your website.",
    icon: FileText,
  },
  settings: {
    title: "Settings",
    description: "Manage application and system configurations.",
    icon: Settings,
  },
};

const ModulePage = () => {
  const location = useLocation();

  const currentModule = location.pathname.split("/").filter(Boolean).pop();

  const config = moduleConfig[currentModule] || {
    title: "Management",
    description: "Manage your application modules from here.",
    icon: Layers,
  };

  const Icon = config.icon;

  return (
    <div className="min-h-screen space-y-6 bg-[#f8f8f7] p-4 md:p-7">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link
          to="/dashboard"
          className="transition hover:text-amber-700"
        >
          Dashboard
        </Link>

        <span>/</span>

        <span className="font-medium text-slate-600">
          {config.title}
        </span>
      </div>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-100 bg-amber-50">
            <Icon size={23} className="text-amber-700" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {config.title}
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              {config.description}
            </p>
          </div>
        </div>

        <Link
          to="/dashboard"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </div>

      {/* Development Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
        <div className="rounded-lg bg-amber-100 p-2">
          <Construction size={19} className="text-amber-700" />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-amber-900">
            Module under development
          </h3>

          <p className="mt-1 text-xs leading-5 text-amber-800/80">
            This module is part of the SecureCam administration system.
            Its management features are being prepared.
          </p>
        </div>
      </div>

      {/* Main Empty State */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex min-h-[400px] flex-col items-center justify-center px-5 py-14 text-center">

          {/* Icon */}
          <div className="relative mb-6">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-amber-100 bg-amber-50">
              <Icon size={42} strokeWidth={1.5} className="text-amber-700" />
            </div>

            <div className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full border-4 border-white bg-slate-900">
              <Code2 size={14} className="text-amber-400" />
            </div>
          </div>

          <div className="mb-3 flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Coming Soon
            </span>
          </div>

          <h2 className="text-xl font-bold text-slate-900">
            {config.title}
          </h2>

          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            This section is ready for development. Management tools and
            functionality for this module will be available here.
          </p>

          <div className="mt-7 flex items-center gap-2 text-xs font-medium text-slate-400">
            <Sparkles size={15} className="text-amber-500" />
            Part of your SecureCam Admin Panel
          </div>
        </div>

        {/* Bottom Information */}
        <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Module: <span className="font-semibold text-slate-700">{currentModule}</span>
          </p>

          <p className="text-xs text-slate-400">
            SecureCam Management System
          </p>
        </div>
      </div>
    </div>
  );
};

export default ModulePage;
