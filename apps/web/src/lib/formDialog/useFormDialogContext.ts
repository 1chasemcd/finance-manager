import { useState } from "react";
import { useAppForm } from "../form/useAppForm";
import type { FormSchema } from "../form";
import type {
  FormDialogBehavior,
  FormDialogBehaviorAttachementContext,
  FormDialogConfig,
  FormDialogContext,
} from "./types";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface Empty {}

type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

type MetaJoin<Base, Extension> = Prettify<Base & Extension>;
type MetaOfBehavior<T> =
  T extends FormDialogBehavior<FormSchema, infer Meta, unknown> ? Meta : never;

type FormDialogContextBuilder<Schema extends FormSchema, Meta, Triggers> = {
  context: FormDialogContext<Schema>;
  meta: Meta;
  withBehavior: <BehaviorMeta, BehaviorTriggers>(
    behavior: FormDialogBehavior<Schema, BehaviorMeta, BehaviorTriggers>,
  ) => FormDialogContextBuilder<Schema, MetaJoin<Meta, BehaviorMeta>, Triggers & BehaviorTriggers>;
} & {
  [K in keyof Triggers]: Triggers[K];
};

function buildContext<Schema extends FormSchema, Meta, Triggers>(
  context: FormDialogContext<Schema>,
  meta: Meta,
  triggers: Triggers,
  attachementContext: FormDialogBehaviorAttachementContext<Schema, unknown>,
): FormDialogContextBuilder<Schema, Meta, Triggers> {
  return {
    context,
    meta,
    withBehavior: (behavior) =>
      buildContext(
        context,
        meta as MetaJoin<Meta, MetaOfBehavior<typeof behavior>>,
        { ...triggers, ...behavior.attach(attachementContext) },
        attachementContext,
      ),
    ...triggers,
  };
}

export function useFormDialogContext<Schema extends FormSchema>(
  schema: Schema,
): FormDialogContextBuilder<Schema, Empty, Empty> {
  const [isOpen, setIsOpen] = useState(false);
  const form = useAppForm({ schema });
  const [config, setConfig] = useState<FormDialogConfig<Schema>>({});
  const [meta, setMeta] = useState<unknown>({});
  const attachementContext = { setConfig, setMeta, setIsOpen };
  const context = { isOpen, setIsOpen, form, config };

  return buildContext(context, meta as Empty, {}, attachementContext);
}
