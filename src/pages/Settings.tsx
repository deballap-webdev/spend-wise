import useActiveComponent from "../hooks/useActiveOutlet";
import Preferences from "../components/Preferences";
import DangerZone from "../components/DangerZone";
const Settings = () => {
  useActiveComponent("Settings");
  return (
    <main className="bg-BODY-BG flex min-h-[calc(100vh-80px)] w-full grow flex-col gap-4 px-4 pt-3 pb-12 md:px-8 lg:px-12">
      <h2 className="text-[1.3rem] font-bold">Settings</h2>
      <p className="text-LIGHT-TEXT -mt-3 text-[0.8rem]">
        Make your workspace feel like you
      </p>
      <Preferences />
      <DangerZone />
    </main>
  );
};

export default Settings;
