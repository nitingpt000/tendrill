import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export const ArrowIcon = (p: IconProps): React.JSX.Element => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" {...p}>
    <path
      d="M5 12h14M13 6l6 6-6 6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const BackIcon = (p: IconProps): React.JSX.Element => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" {...p}>
    <path
      d="M19 12H5M11 6l-6 6 6 6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const PlusIcon = (p: IconProps): React.JSX.Element => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" {...p}>
    <path
      d="M12 5v14M5 12h14"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const ExternalIcon = (p: IconProps): React.JSX.Element => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" {...p}>
    <path
      d="M7 17L17 7M17 7H8M17 7V16"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CaretIcon = (p: IconProps): React.JSX.Element => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" {...p}>
    <path
      d="M6 9l6 6 6-6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CloseIcon = (p: IconProps): React.JSX.Element => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" {...p}>
    <path
      d="M6 6l12 12M18 6L6 18"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const LockIcon = (p: IconProps): React.JSX.Element => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...p}>
    <rect
      x="4"
      y="11"
      width="16"
      height="10"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <path
      d="M8 11V8a4 4 0 018 0v3"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

export const ChartIcon = (p: IconProps): React.JSX.Element => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...p}>
    <path
      d="M4 19h16"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M7 15l4-5 3 3 4-7"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14 6h4v4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const BoltIcon = (p: IconProps): React.JSX.Element => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...p}>
    <path
      d="M13 3L4 14h6l-1 7 9-11h-6l1-7z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const GiftIcon = (p: IconProps): React.JSX.Element => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...p}>
    <rect
      x="3"
      y="8"
      width="18"
      height="4"
      rx="1"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <path
      d="M5 12v8h14v-8M12 8v13"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <path
      d="M12 8s-3-5-5-2 5 2 5 2zM12 8s3-5 5-2-5 2-5 2z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ShieldIcon = (p: IconProps): React.JSX.Element => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" {...p}>
    <path
      d="M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M9 12l2 2 4-4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SlidersIcon = (p: IconProps): React.JSX.Element => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...p}>
    <path
      d="M4 7h12M4 12h8M4 17h16"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="18" cy="7" r="2" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="14" cy="12" r="2" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="8" cy="17" r="2" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export const MezoMarkIcon = (p: IconProps): React.JSX.Element => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" {...p}>
    <circle
      cx="12"
      cy="12"
      r="9"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <path
      d="M8 14V9l4 4 4-4v5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const TwitterIcon = (p: IconProps): React.JSX.Element => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
  </svg>
);

export const DiscordIcon = (p: IconProps): React.JSX.Element => (
  <svg width="16" height="14" viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M20.317 4.37a19.79 19.79 0 00-4.885-1.515.07.07 0 00-.073.035c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.07.07 0 00-.073-.035 19.74 19.74 0 00-4.885 1.515.063.063 0 00-.03.027C.533 9.045-.32 13.58.099 18.058a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.077.077 0 00.084-.027c.462-.63.873-1.295 1.226-1.994.022-.043.001-.094-.044-.111a13.1 13.1 0 01-1.872-.892.077.077 0 01-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 01.078-.01c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 01.079.009c.12.099.246.198.373.292a.077.077 0 01-.006.127 12.3 12.3 0 01-1.873.892.077.077 0 00-.041.111c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.84 19.84 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.029zM8.02 15.331c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
  </svg>
);

export const GithubIcon = (p: IconProps): React.JSX.Element => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M12 .5a12 12 0 00-3.79 23.4c.6.1.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.21.09 1.85 1.24 1.85 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 016 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.65.24 2.87.12 3.17.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0012 .5z" />
  </svg>
);
