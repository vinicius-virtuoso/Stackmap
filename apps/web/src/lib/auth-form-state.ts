// Estado devolvido pelas Server Actions de login e cadastro para o formulário
export type AuthFormState = {
  message?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
  // devolvido de volta para o formulário não perder o que a pessoa digitou (a senha nunca volta)
  values?: { name?: string; email?: string };
};
