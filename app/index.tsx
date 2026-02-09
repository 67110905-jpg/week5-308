import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Checkbox from "../components/Checkbox";
import CustomButton from "../components/CustomButton";
import CustomInput from "../components/CustomInput";
import "./global.css";

// Interface สำหรับข้อมูล Form
interface FormData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  address: string;      // 4.1 เพิ่มที่อยู่
  gender: string;       // 4.3 เพิ่มเพศ
  dob: Date;            // 4.4 เพิ่มวันเกิด
  isAccepted: boolean;  // 4.2 เพิ่มการยอมรับเงื่อนไข
}

// Interface สำหรับ Error Messages
interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  address?: string;
  gender?: string;
  dob?: string;
  isAccepted?: string;
}

export default function Index() {
  // State สำหรับเก็บข้อมูล Form
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    address: "",
    gender: "",
    dob: new Date(),
    isAccepted: false,
  });

  // State สำหรับเก็บ Error Messages
  const [errors, setErrors] = useState<FormErrors>({});

  // State สำหรับเช็คว่า field ไหนถูก touch แล้ว
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});

  // State สำหรับ loading
  const [isLoading, setIsLoading] = useState(false);

  // State สำหรับแสดง DatePicker
  const [showDatePicker, setShowDatePicker] = useState(false);

  // ฟังก์ชัน Validation สำหรับแต่ละ field
  const validateField = (name: string, value: any): string | undefined => {
    switch (name) {
      case "fullName":
        if (!value.trim()) {
          return "กรุณากรอกชื่อ-นามสกุล";
        }
        if (value.trim().length < 3) {
          return "ชื่อ-นามสกุลต้องมีอย่างน้อย 3 ตัวอักษร";
        }
        return undefined;

      case "email":
        if (!value.trim()) {
          return "กรุณากรอกอีเมล";
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          return "รูปแบบอีเมลไม่ถูกต้อง";
        }
        return undefined;

      case "phone":
        if (!value.trim()) {
          return "กรุณากรอกเบอร์โทรศัพท์";
        }
        const phoneRegex = /^[0-9]{10}$/;
        if (!phoneRegex.test(value)) {
          return "เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก";
        }
        return undefined;

      case "password":
        if (!value) {
          return "กรุณากรอกรหัสผ่าน";
        }
        if (value.length < 6) {
          return "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
        }
        return undefined;

      case "confirmPassword":
        if (!value) {
          return "กรุณายืนยันรหัสผ่าน";
        }
        if (value !== formData.password) {
          return "รหัสผ่านไม่ตรงกัน";
        }
        return undefined;

      case "address":
        if (!value.trim()) {
          return "กรุณากรอกที่อยู่";
        }
        if (value.trim().length < 10) {
          return "ต้องกรอกอย่างน้อย 10 ตัวอักษร";
        }
        return undefined;

      case "gender":
        if (!value) {
          return "กรุณาเลือกเพศ";
        }
        return undefined;

      case "dob":
        const today = new Date();
        const age = today.getFullYear() - value.getFullYear();
        if (age < 13) {
          return "อายุต้องมากกว่า 13 ปี";
        }
        return undefined;

      case "isAccepted":
        if (!value) {
          return "กรุณายอมรับข้อกำหนดและเงื่อนไข";
        }
        return undefined;

      default:
        return undefined;
    }
  };

  // ฟังก์ชันจัดการเมื่อมีการเปลี่ยนแปลงค่าใน Input
  const handleChange = (name: keyof FormData, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (touched[name]) {
      const error = validateField(name, value);
      setErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    }
  };

  // ฟังก์ชันจัดการเมื่อ Input ถูก blur
  const handleBlur = (name: keyof FormData) => {
    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));

    const error = validateField(name, formData[name]);
    setErrors((prev) => ({
      ...prev,
      [name]: error,
    }));
  };

  // ฟังก์ชัน Validate ทั้ง Form
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;

    (Object.keys(formData) as Array<keyof FormData>).forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    const allTouched: { [key: string]: boolean } = {};
    Object.keys(formData).forEach((key) => {
      allTouched[key] = true;
    });
    setTouched(allTouched);

    return isValid;
  };

  // ฟังก์ชันจัดการเมื่อกด Submit
  const handleSubmit = async () => {
    Keyboard.dismiss();

    if (!validateForm()) {
      Alert.alert("ข้อมูลไม่ถูกต้อง", "กรุณาตรวจสอบข้อมูลและลองใหม่อีกครั้ง");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      Alert.alert(
        "สำเร็จ!",
        `ลงทะเบียนสำเร็จ\n\nชื่อ: ${formData.fullName}\nเพศ: ${formData.gender}`,
        [
          { text: "ตกลง" },
          { text: "รีเซ็ตฟอร์ม", onPress: handleReset, style: "cancel" },
        ]
      );
    }, 2000);
  };

  // ฟังก์ชันรีเซ็ตฟอร์ม
  const handleReset = () => {
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      address: "",
      gender: "",
      dob: new Date(),
      isAccepted: false,
    });
    setErrors({});
    setTouched({});
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          className="flex-1 bg-gray-50"
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View className="bg-blue-600 pt-16 pb-8 px-6">
            <Text className="text-white text-3xl font-bold">
              ลงทะเบียนสมาชิก
            </Text>
            <Text className="text-blue-100 text-base mt-2">
              กรุณากรอกข้อมูลให้ครบถ้วน
            </Text>
          </View>

          {/* Form Container */}
          <View className="px-6 mt-6">
            {/* ชื่อ-นามสกุล */}
            <CustomInput
              label="ชื่อ-นามสกุล"
              placeholder="ระบุชื่อและนามสกุล"
              value={formData.fullName}
              onChangeText={(value) => handleChange("fullName", value)}
              onBlur={() => handleBlur("fullName")}
              error={errors.fullName}
              touched={touched.fullName}
            />

            {/* อีเมล */}
            <CustomInput
              label="อีเมล"
              placeholder="example@email.com"
              value={formData.email}
              onChangeText={(value) => handleChange("email", value)}
              onBlur={() => handleBlur("email")}
              error={errors.email}
              touched={touched.email}
              keyboardType="email-address"
            />

            {/* ที่อยู่ (4.1) */}
            <CustomInput
              label="ที่อยู่"
              placeholder="ระบุที่อยู่ปัจจุบันของคุณ"
              value={formData.address}
              onChangeText={(value) => handleChange("address", value)}
              onBlur={() => handleBlur("address")}
              error={errors.address}
              touched={touched.address}
              multiline={true}
              maxLength={200}
              showCharCount={true}
            />

            {/* เลือกเพศ (4.3) */}
            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2">เพศ</Text>
              <View className="flex-row">
                <TouchableOpacity 
                  onPress={() => handleChange("gender", "ชาย")}
                  className={`flex-1 mr-2 py-3 border-2 rounded-lg items-center ${formData.gender === "ชาย" ? "bg-blue-100 border-blue-600" : "bg-white border-gray-300"}`}
                >
                  <Text>ชาย</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => handleChange("gender", "หญิง")}
                  className={`flex-1 mr-2 py-3 border-2 rounded-lg items-center ${formData.gender === "หญิง" ? "bg-blue-100 border-blue-600" : "bg-white border-gray-300"}`}
                >
                  <Text>หญิง</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => handleChange("gender", "ไม่ระบุ")}
                  className={`flex-1 py-3 border-2 rounded-lg items-center ${formData.gender === "ไม่ระบุ" ? "bg-blue-100 border-blue-600" : "bg-white border-gray-300"}`}
                >
                  <Text>ไม่ระบุ</Text>
                </TouchableOpacity>
              </View>
              {touched.gender && errors.gender && <Text className="text-red-500 text-sm mt-1">{errors.gender}</Text>}
            </View>

            {/* วันเกิด (4.4) */}
            <View className="mb-4">
              <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                <CustomInput
                  label="วันเกิด"
                  value={formData.dob.toLocaleDateString("th-TH")}
                  editable={false}
                  error={errors.dob}
                  touched={touched.dob}
                />
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={formData.dob}
                  mode="date"
                  display="default"
                  onChange={(event, date) => {
                    setShowDatePicker(false);
                    if (date) handleChange("dob", date);
                  }}
                />
              )}
            </View>

            {/* รหัสผ่าน */}
            <CustomInput
              label="รหัสผ่าน"
              placeholder="อย่างน้อย 6 ตัวอักษร"
              value={formData.password}
              onChangeText={(value) => handleChange("password", value)}
              onBlur={() => handleBlur("password")}
              error={errors.password}
              touched={touched.password}
              secureTextEntry
            />

            {/* ยอมรับข้อตกลง (4.2) */}
            <Checkbox
              label="ฉันยอมรับข้อกำหนดและเงื่อนไขการใช้งาน"
              checked={formData.isAccepted}
              onPress={() => handleChange("isAccepted", !formData.isAccepted)}
              error={errors.isAccepted}
              touched={touched.isAccepted}
            />

            {/* Buttons */}
            <View className="mt-4">
              <View className="mb-3">
                <CustomButton
                  title="ลงทะเบียน"
                  onPress={handleSubmit}
                  variant="primary"
                  loading={isLoading}
                />
              </View>
              <CustomButton
                title="รีเซ็ตฟอร์ม"
                onPress={handleReset}
                variant="secondary"
                disabled={isLoading}
              />
            </View>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}