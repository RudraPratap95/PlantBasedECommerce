import { Outlet } from "react-router-dom";
import ProfileSidebar from "../components/profile/ProfileSidebar";

function ProfilePage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 pt-8 pb-16 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Sidebar - 1 column */}
            <div className="md:col-span-1">
              <ProfileSidebar />
            </div>

            {/* Main Content - 3 columns */}
            <div className="md:col-span-3">
              <div className="bg-white dark:bg-slate-800 border border-transparent dark:border-slate-700 rounded-xl shadow-lg p-6 min-h-[500px] transition-colors">
                <Outlet />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
