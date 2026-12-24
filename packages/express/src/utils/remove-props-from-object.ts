type RemovePropsFromObjectProps<
  Source extends object,
  Prop extends keyof Source
> = {
  object: Source
  props: Prop[]
}

export const removePropsFromObject = <
  Source extends object,
  Prop extends keyof Source
>({
  object,
  props
}: RemovePropsFromObjectProps<Source, Prop>): Omit<Source, Prop> => {
  const result = { ...object }

  props.forEach(prop => delete result[prop])

  return result
}
