// Icons come from the Tabler icon font (npm: @tabler/icons-webfont).
// Browse every name at https://tabler.io/icons (or use the picker in the dashboard).
import "@tabler/icons-webfont/dist/tabler-icons-300.min.css";

// A custom element keeps icons clear of the layout's `span` / `i` selectors.
export default function Icon({ name, className = "" }) {
  return <ti-icon class={("ti ti-" + name + " " + className).trim()} aria-hidden="true"></ti-icon>;
}
