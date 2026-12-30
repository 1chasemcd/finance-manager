import { useState } from "react";
import { useAppForm } from "./useAppForm";
import type z from "zod";
import type { FormSchema } from ".";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface Empty {}

type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

export interface FormDialogContext<Schema extends FormSchema> {
  isOpen: boolean;
  close: () => void;
  form: ReturnType<typeof useAppForm<Schema>>;
  title?: string;
  values?: Partial<z.input<Schema>>;
  actions?: React.ReactNode;
  onSave?: (data: z.output<Schema>) => Promise<void>;
}

interface FormDialogOpenParam<Schema extends FormSchema, Meta> {
  meta: Meta;
  title?: string;
  values?: Partial<z.input<Schema>>;
  actions?: React.ReactNode;
  onSave?: (data: z.output<Schema>) => Promise<void>;
}

type FormDialogOpener<Schema extends FormSchema, Meta> = (
  param: FormDialogOpenParam<Schema, Meta>,
) => void;

export type FormDialogBehavior<Schema extends FormSchema, Meta, Triggers> = (
  open: FormDialogOpener<Schema, Meta>,
) => Triggers;

type UseFormDialogContextReturn<Schema extends FormSchema, Meta, Triggers> = {
  context: FormDialogContext<Schema>;
  meta: Meta;
  withBehavior: <BehaviorMeta, BehaviorTriggers>(
    behavior: FormDialogBehavior<Schema, BehaviorMeta, BehaviorTriggers>,
  ) => UseFormDialogContextReturn<
    Schema,
    Prettify<Meta & Partial<BehaviorMeta>>,
    Triggers & BehaviorTriggers
  >;
} & {
  [K in keyof Triggers]: Triggers[K];
};

function buildContext<Schema extends FormSchema, Meta, Triggers>(
  context: FormDialogContext<Schema>,
  meta: Meta,
  triggers: Triggers,
  opener: FormDialogOpener<Schema, unknown>,
): UseFormDialogContextReturn<Schema, Meta, Triggers> {
  return {
    context,
    meta,
    withBehavior: <BehaviorMeta, BehaviorTriggers>(
      behavior: FormDialogBehavior<Schema, BehaviorMeta, BehaviorTriggers>,
    ) => {
      const behaviorTriggers = behavior(opener);
      return buildContext(
        context,
        meta as Meta & Partial<BehaviorMeta>,
        { ...triggers, ...behaviorTriggers },
        opener,
      );
    },
    ...triggers,
  };
}

export function useFormDialogContext<Schema extends FormSchema>(
  schema: Schema,
): UseFormDialogContextReturn<Schema, Empty, Empty> {
  const [isOpen, setIsOpen] = useState(false);
  const form = useAppForm({ schema });
  const [param, setParam] = useState<FormDialogOpenParam<Schema, unknown>>({ meta: {} });
  const { meta, ...rest } = param;

  const handleOpen = <Meta>(data: FormDialogOpenParam<Schema, Meta>) => {
    setParam(data);
    setIsOpen(true);
  };

  const context = {
    isOpen,
    close: () => setIsOpen(false),
    form,
    ...rest,
  };
  return buildContext(context, meta as Empty, {}, handleOpen);
}
