import { useEffect } from "react";
import { useStoreActions } from "../store";
import type { ActiveOutlet } from "../models/uiModel";

const useActiveComponent = (outlet: ActiveOutlet) => {
  const setActiveOutlet = useStoreActions(
    (actions) => actions.ui.setActiveOutlet,
  );
  useEffect(() => {
    setActiveOutlet(outlet);
    return () => {
      setActiveOutlet(null);
    };
  }, [outlet, setActiveOutlet]);
};

export default useActiveComponent;
