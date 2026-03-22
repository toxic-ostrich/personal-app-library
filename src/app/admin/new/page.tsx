import { AppForm } from "@/components/app-form";

export default function NewAppPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Add New App</h1>
      <AppForm />
    </div>
  );
}
