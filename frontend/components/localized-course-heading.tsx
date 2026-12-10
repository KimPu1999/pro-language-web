"use client";

import { useI18n } from "@/lib/i18n";

export function LocalizedCourseHeading({ title, titleMm, description, descriptionMm, className = "" }: { title: string; titleMm?: string; description?: string; descriptionMm?: string; className?: string }) {
  const { localized } = useI18n();
  return <div className={className}><h1 className="mt-2 break-words text-3xl font-bold tracking-tight text-text sm:text-4xl">{localized(title, titleMm)}</h1>{(description || descriptionMm) && <p className="mt-3 max-w-3xl text-sm leading-6 text-paragraph sm:text-base">{localized(description, descriptionMm)}</p>}</div>;
}

export function LocalizedModuleHeading({ title, titleMm, description, descriptionMm }: { title: string; titleMm?: string; description?: string; descriptionMm?: string }) {
  const { localized } = useI18n();
  return <><h1 className="mt-2 break-words text-3xl font-bold tracking-tight text-text sm:text-4xl">{localized(title, titleMm)}</h1>{(description || descriptionMm) && <p className="mt-3 text-sm leading-6 text-paragraph">{localized(description, descriptionMm)}</p>}</>;
}

export function LocalizedLessonHeading({ title, titleMm }: { title: string; titleMm?: string }) {
  const { localized } = useI18n();
  return <h1 className="mt-1.5 text-[1.625rem] font-bold leading-[1.35] tracking-tight text-text sm:text-[1.75rem] lg:text-[2rem]">{localized(title, titleMm)}</h1>;
}

export function LocalizedText({ english, burmese }: { english: string; burmese?: string }) {
  const { localized } = useI18n();
  return <>{localized(english, burmese)}</>;
}
