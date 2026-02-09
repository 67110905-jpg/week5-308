import React from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';

interface CustomInputProps extends TextInputProps {
  label: string;
  error?: string;
  touched?: boolean;
  // เพิ่ม props สำหรับตัวนับตัวอักษร
  showCharCount?: boolean;
}

export default function CustomInput({
  label,
  error,
  touched,
  showCharCount,
  ...props
}: CustomInputProps) {
  const hasError = touched && error;

  return (
    <View className="w-full mb-4">
      {/* Label */}
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-gray-700 font-semibold text-base">
          {label}
        </Text>
        {/* แสดงจำนวนตัวอักษร ถ้ากำหนด showCharCount และมี maxLength */}
        {showCharCount && props.maxLength && (
          <Text className="text-gray-400 text-xs">
            {(props.value || "").length}/{props.maxLength}
          </Text>
        )}
      </View>

      {/* Input Field */}
      <TextInput
        className={`
          w-full px-4 py-3 rounded-lg border-2
          ${hasError ? "border-red-500" : "border-gray-300"}
          ${props.editable === false ? "bg-gray-100" : "bg-white"}
          text-base text-gray-800
        `}
        // ปรับสไตล์เพิ่มเติมสำหรับ multiline
        style={props.multiline ? { height: 100, textAlignVertical: 'top' } : {}}
        placeholderTextColor="#9CA3AE"
        {...props}
      />

      {/* Error Message */}
      {hasError && (
        <Text className="text-red-500 text-sm mt-1">
          {error}
        </Text>
      )}
    </View>
  );
}