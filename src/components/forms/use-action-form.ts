"use client";

import { type FormEvent, startTransition, useActionState } from "react";

/**
 * Como `useActionState`, pero envía desde `onSubmit` en lugar de `<form action>`: así React no
 * reinicia el formulario y el usuario conserva lo que escribió cuando hay errores de validación.
 */
export function useActionForm<State>(
  action: (state: Awaited<State>, formData: FormData) => State | Promise<State>,
  initialState: Awaited<State>,
) {
  const [state, dispatch, pending] = useActionState(action, initialState);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => dispatch(formData));
  }

  return { state, pending, onSubmit };
}
