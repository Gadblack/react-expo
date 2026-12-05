import { useCallback, useEffect, useRef, useState } from 'react';
import { TaskFormErrors, TaskFormFields, TaskFormValues } from '../types/task';
import { fieldsToValues, hasErrors, validateTaskForm } from '../utils/task';

interface Options {
  initialValues?: Partial<TaskFormValues>;
  onSubmit: (values: TaskFormValues) => void | Promise<void>;
  /** Вызывается при каждом изменении полей (кроме первого рендера) — нужен для черновика. */
  onValuesChange?: (values: TaskFormValues) => void;
}

export interface UseTaskFormResult {
  fields: TaskFormFields;
  errors: TaskFormErrors;
  setField: <K extends keyof TaskFormFields>(key: K, value: TaskFormFields[K]) => void;
  submit: () => Promise<void>;
}

/** Состояние, валидация и отправка формы задачи. Разметка — в компоненте TaskForm. */
export function useTaskForm({ initialValues, onSubmit, onValuesChange }: Options): UseTaskFormResult {
  const [fields, setFields] = useState<TaskFormFields>(() => ({
    title: initialValues?.title ?? '',
    subject: initialValues?.subject ?? '',
    priority: initialValues?.priority ?? 'medium',
    dueDate: initialValues?.dueDate ?? '',
    description: initialValues?.description ?? '',
  }));
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const changeRef = useRef(onValuesChange);
  useEffect(() => {
    changeRef.current = onValuesChange;
  });

  const isFirstRun = useRef(true);
  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    changeRef.current?.(fieldsToValues(fields));
  }, [fields]);

  // После первой неудачной отправки ошибки пересчитываются по мере ввода
  useEffect(() => {
    if (submitted) setErrors(validateTaskForm(fields));
  }, [fields, submitted]);

  const setField = useCallback(
    <K extends keyof TaskFormFields>(key: K, value: TaskFormFields[K]) => {
      setFields((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const submit = useCallback(async () => {
    setSubmitted(true);
    const found = validateTaskForm(fields);
    setErrors(found);
    if (hasErrors(found)) return;
    await onSubmit(fieldsToValues(fields));
  }, [fields, onSubmit]);

  return { fields, errors, setField, submit };
}
