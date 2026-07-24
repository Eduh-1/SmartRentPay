import { Platform } from "react-native";
import ImageSliderNative from "./imageslider.native";
import ImageSliderWeb from "./imageslider.web";

export default function ImageSlider(props: any) {
  if (Platform.OS === "web") {
    return <ImageSliderWeb {...props} />;
  }
  return <ImageSliderNative {...props} />;
}