import type z from "zod";
import type { FormSchema, useAppForm } from "../form";

export type MetaOption<T> = T | Record<string, unknown>;

export interface FormDialogConfig<Schema extends FormSchema> {
  values?: Partial<z.input<Schema>>;
  onSave?: (data: z.output<Schema>) => Promise<void>;
}

export interface FormDialogContext<Schema extends FormSchema> {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  form: ReturnType<typeof useAppForm<Schema>>;
  config: FormDialogConfig<Schema>;
}

export interface FormDialogBehaviorAttachementContext<Schema extends FormSchema, Meta> {
  setConfig: (config: FormDialogConfig<Schema>) => void;
  setMeta: (meta: Meta) => void;
  setIsOpen: (isOpen: boolean) => void;
}

export interface FormDialogBehavior<Schema extends FormSchema, Meta, Triggers> {
  attach: (context: FormDialogBehaviorAttachementContext<Schema, Meta>) => Triggers;
}
