import { V as Vue } from "./vue.esm-79369350.js";
import { T as TrustBadges, F as FrequentlyBoughtTogether } from "./FrequentlyBoughtTogether-1a013893.js";
import "./_plugin-vue2_normalizer-9c6b8b3d.js";
function mountIfPresent(selector, component, props = {}) {
  const el = document.querySelector(selector);
  if (!el) {
    return null;
  }
  const datasetProps = { ...props };
  if (el.dataset.itemId) {
    datasetProps.itemId = parseInt(el.dataset.itemId, 10);
  }
  if (el.dataset.compact === "1" || el.dataset.compact === "true") {
    datasetProps.compact = true;
  }
  if (el.dataset.fetchOnMount === "1" || el.dataset.fetchOnMount === "true") {
    datasetProps.fetchOnMount = true;
  }
  if (el.dataset.title) {
    datasetProps.title = el.dataset.title;
  }
  return new Vue({
    el,
    render: (h) => h(component, { props: datasetProps })
  });
}
document.addEventListener("DOMContentLoaded", () => {
  const boot = window.__socialProofBoot || {};
  mountIfPresent("#product-trust-badges", TrustBadges, {
    badges: boot.trustBadges || null,
    enabled: boot.trustBadgesEnabled !== false,
    compact: false
  });
  mountIfPresent("#product-frequently-bought", FrequentlyBoughtTogether, {
    itemId: boot.itemId || null,
    limit: boot.fbtLimit || 8,
    showCount: !!boot.showFbtCount
  });
});
