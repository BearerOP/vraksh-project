import type { ReactNode } from "react";

const SettingsSection = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section>
    <h2 className="mb-4 text-base font-semibold">{title}</h2>
    {children}
  </section>
);

export default SettingsSection;
