import {
  LuGlobe, LuShoppingBag, LuLayoutDashboard, LuLayers, LuSmartphone, LuWorkflow, LuPlug,
  LuCreditCard, LuBuilding2, LuShieldCheck, LuSparkles,
} from 'react-icons/lu';

const MAP = {
  globe: LuGlobe, 'shopping-bag': LuShoppingBag, 'layout-dashboard': LuLayoutDashboard, layers: LuLayers,
  smartphone: LuSmartphone, workflow: LuWorkflow, plug: LuPlug, 'credit-card': LuCreditCard,
  building: LuBuilding2, 'shield-check': LuShieldCheck,
};

export default function Icon({ name, className = 'h-5 w-5', ...rest }) {
  const C = MAP[name] || LuSparkles;
  return <C className={className} aria-hidden="true" {...rest} />;
}
