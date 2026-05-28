export const PILL_API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const identifyPill = async (imageUri, question = "이 약이 무엇인지 설명해줘") => {
  let imageBlob;
  if (typeof imageUri === "string" && imageUri.startsWith("blob:")) {
    const blobRes = await fetch(imageUri);
    imageBlob = await blobRes.blob();
  } else if (imageUri instanceof Blob || imageUri instanceof File) {
    imageBlob = imageUri;
  } else {
    throw new Error("지원하지 않는 이미지 형식");
  }
  const formData = new FormData();
  formData.append("image", imageBlob, "pill.jpg");
  formData.append("question", question);
  const response = await fetch(`${PILL_API_URL}/identify`, {
    method: "POST",
    body: formData,
  });
  if (!response.ok) throw new Error(`서버 오류: ${response.status}`);
  return await response.json();
};

export const checkHealth = async () => {
  const response = await fetch(`${PILL_API_URL}/health`);
  return await response.json();
};
