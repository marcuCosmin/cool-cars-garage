import type {
  FormDateProps,
  FormData,
  FormFileProps,
  FormInputProps,
  FormSelectProps,
  FormToggleProps
} from "@/globals/forms/forms.models"
import type { FileEntityType } from "@/globals/requests/requests.model"

import type { DatePickerProps } from "@/components/basic/DatePicker"
import type { FileInputProps } from "@/components/basic/FileInput"
import type { InputProps } from "@/components/basic/Input"
import type { SelectProps } from "@/components/basic/Select"
import type { ToggleProps } from "@/components/basic/Toggle"

import type { FormFieldComponentProps } from "./components/basic/Form/Form.models"

import type { SelectOptionsCollection } from "./components/basic/Form/FormSelectField.utils"

import type { FormSelectDynamicOptions } from "./utils/extendFormFields"

type FormFieldOwnProps<T> = Omit<
  T,
  keyof Omit<FormFieldComponentProps<T>, "label">
>

type ExtendedInputVariant<
  InputVariant,
  FormFields extends FormData
> = InputVariant extends unknown
  ? FormFieldOwnProps<InputVariant> &
      FormInputProps<FormFields> & {
        defaultValue?: string
      }
  : never

export type ExtendedFormInputProps<T extends FormData> = ExtendedInputVariant<
  InputProps,
  T
>
export type ExtendedFormSelectProps<T extends FormData> = FormFieldOwnProps<
  Omit<SelectProps, "isLoading" | "options">
> &
  Omit<FormSelectProps<T, keyof T>, "options"> & {
    defaultValue?: string
    options:
      | SelectProps["options"]
      | FormSelectDynamicOptions<SelectOptionsCollection, true>
  }
export type ExtendedFormToggleProps<T extends FormData> =
  FormFieldOwnProps<ToggleProps> &
    FormToggleProps<T> & { defaultValue?: boolean }
export type ExtendedFormDateComponentProps<T extends FormData> =
  FormFieldOwnProps<DatePickerProps> &
    FormDateProps<T> & { defaultValue?: number }

export type ExtendedFormFileProps<T extends FormData> =
  FormFieldOwnProps<FileInputProps> &
    FormFileProps<T> & {
      uploadType: FileEntityType
      resourceId: string
      defaultValue?: string
    }

export type ExtendedFormFieldProps<T extends FormData> =
  | ExtendedFormInputProps<T>
  | ExtendedFormSelectProps<T>
  | ExtendedFormToggleProps<T>
  | ExtendedFormDateComponentProps<T>
  | ExtendedFormFileProps<T>

export type ExtendedFormFieldsSchema<T extends FormData> = {
  [key in keyof T]: ExtendedFormFieldProps<T>
}
