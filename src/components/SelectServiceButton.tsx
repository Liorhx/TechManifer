"use client";

import { ReactNode } from "react";
import { ServiceCategory } from "@/lib/servicesData";

interface SelectServiceButtonProps {
  serviceId: ServiceCategory;
  amountInr: number;
  className?: string;
  children: ReactNode;
}

export function SelectServiceButton({
  serviceId,
  amountInr,
  className,
  children,
}: SelectServiceButtonProps) {
  function handleClick() {
    window.dispatchEvent(
      new CustomEvent("techmanifer:select-service", {
        detail: { serviceId, amountInr },
      })
    );
    const payEl = document.getElementById("pay");
    if (payEl) {
      payEl.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  );
}
