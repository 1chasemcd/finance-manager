import { useState } from "react";
import { useAppForm } from "../form/useAppForm";
import type { FormSchema } from "../form";
import type {
  FormDialogBehavior,
  FormDialogBehaviorAttachementContext,
  FormDialogConfig,
  FormDialogContext,
} from ".";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface Empty {}
type Prettify<T> = { [K in keyof T]: T[K] } & {};

type FormDialogContextBuilder<Schema extends FormSchema, Meta, Triggers> = {
  context: FormDialogContext<Schema>;
  meta: Meta;
  withBehavior: <BehaviorMeta, BehaviorTriggers>(
    behavior: FormDialogBehavior<Schema, BehaviorMeta, BehaviorTriggers>,
  ) => FormDialogContextBuilder<Schema, Meta | BehaviorMeta, Prettify<Triggers & BehaviorTriggers>>;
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
    ...triggers,
    context,
    meta,
    withBehavior: (behavior) =>
      buildContext(
        context,
        meta,
        { ...triggers, ...behavior.attach(attachementContext) },
        attachementContext,
      ),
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
