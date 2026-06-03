import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ImageIcon, ChevronLeft, ChevronRight } from "lucide-react";

export default function EditVideo() {
  const { id } = useParams();
  const navigate = useNavigate();

  const BASE_URL = "http://localhost:8081";

  const [currentStep, setCurrentStep] = useState(0);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Education",
    privacy: "PUBLIC",
    contentType: "VIDEO",
    language: "Hindi",
    thumbnail: null,
  });

  const [thumbPreview, setThumbPreview] = useState(null);

  const steps = [
    {
      title: "Basic Info",
      fields: ["title", "description"],
    },
    {
      title: "Thumbnail",
      fields: ["thumbnail"],
    },
    {
      title: "Category",
      fields: ["category"],
    },
    {
      title: "Privacy & Settings",
      fields: ["privacy", "contentType", "language"],
    },
  ];

  // ✅ Load existing video
  useEffect(() => {
    fetch(`${BASE_URL}/api/videos/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setForm({
          title: data.title,
          description: data.description,
          category: data.category,
          privacy: data.privacy,
          contentType: data.contentType,
          language:
            data.language?.toLowerCase() === "hindi" ? "Hindi" : "English",
          thumbnail: null,
        });

        if (data.thumbnailUrl) {
          const url = `http://localhost:8081/${data.thumbnailUrl}?t=${Date.now()}`;
          console.log("Thumbnail URL:", url);
          setTimeout(() => {
            setThumbPreview(url);
          }, 100);
        }
      });
  }, [id]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (files && files.length > 0) {
      const file = files[0];
      console.log("Selected file:", file);

      const previewUrl = URL.createObjectURL(file);
      console.log("Preview URL:", previewUrl);

      setThumbPreview(previewUrl);

      setForm((prev) => ({
        ...prev,
        thumbnail: file,
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleNext = async () => {
    if (isLastStep) {
      // Submit on last step
      const formData = new FormData();

      Object.keys(form).forEach((key) => {
        if (form[key] !== null && form[key] !== undefined) {
          formData.append(key, form[key]);
        }
      });

      const res = await fetch(`${BASE_URL}/api/videos/${id}`, {
        method: "PUT",
        body: formData,
      });

      if (!res.ok) {
        alert("Update failed ❌");
        return;
      }

      const updatedVideo = await res.json();

      if (updatedVideo.thumbnailUrl) {
        setThumbPreview(
          `${BASE_URL}/${updatedVideo.thumbnailUrl}?t=${Date.now()}`,
        );
      }

      alert("Video Updated ✅");
      navigate("/user-dashboard/my-videos");
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isLastStep = currentStep === steps.length - 1;

  return (
    <div className="max-w-2xl mx-auto bg-[#0f0f0f] p-8 text-lg rounded-2xl border border-gray-800 shadow-xl">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-semibold text-white mb-4">
          ✏️ Edit Video
        </h2>

        {/* Progress Bar */}
        <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
          <div
            className="bg-red-600 h-full transition-all duration-300"
            style={{
              width: `${((currentStep + 1) / steps.length) * 100}%`,
            }}
          />
        </div>

        {/* Step Indicators */}
        <div className="flex justify-between mt-4">
          {steps.map((step, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                  idx <= currentStep
                    ? "bg-red-600 text-white"
                    : "bg-gray-700 text-gray-400"
                }`}
              >
                {idx + 1}
              </div>
              <p
                className={`text-xs mt-2 whitespace-nowrap ${
                  idx === currentStep
                    ? "text-red-500 font-semibold"
                    : "text-gray-500"
                }`}
              >
                {step.title}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Form */}
      <form className="space-y-6">
        {/* Step 0: Basic Info */}
        {currentStep === 0 && (
          <>
            <div>
              <label className="text-gray-400 text-sm font-medium">
                Video Title
              </label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter video title"
                className="w-full mt-2 p-3 rounded-lg bg-gray-900 border border-gray-700 focus:border-red-500 outline-none text-white placeholder-gray-600 transition"
              />
            </div>

            <div>
              <label className="text-gray-400 text-sm font-medium">
                Description
              </label>
              <textarea
                name="description"
                rows={4}
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your video..."
                className="w-full mt-2 p-3 rounded-lg bg-gray-900 border border-gray-700 focus:border-red-500 outline-none text-white placeholder-gray-600 transition resize-none"
              />
            </div>
          </>
        )}

        {/* Step 1: Thumbnail */}
        {currentStep === 1 && (
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-4">
              Video Thumbnail
            </label>

            <label
              htmlFor="thumbnailInput"
              className="flex flex-col items-center justify-center border-2 border-dashed border-gray-700 rounded-xl p-8 cursor-pointer hover:border-red-500 transition"
            >
              <ImageIcon size={48} className="text-gray-500 mb-2" />
              <p className="text-gray-400">Click to upload thumbnail</p>
              <p className="text-gray-600 text-sm mt-1">PNG, JPG up to 5MB</p>
            </label>

            <input
              id="thumbnailInput"
              type="file"
              name="thumbnail"
              accept="image/*"
              onChange={handleChange}
              className="hidden"
            />

            {thumbPreview && (
              <div className="mt-6">
                <p className="text-gray-400 text-sm font-medium mb-3">
                  Preview
                </p>
                <img
                  src={thumbPreview}
                  key={thumbPreview}
                  className="w-full rounded-lg border border-gray-700 object-cover max-h-64"
                />
              </div>
            )}
          </div>
        )}

        {/* Step 2: Category */}
        {currentStep === 2 && (
          <div>
            <p className="text-gray-400 text-sm font-medium mb-4">
              Select Category
            </p>
            <div className="grid grid-cols-2 gap-3">
              {[
                "Education",
                "Programming",
                "News",
                "Islamic",
                "Non Islamic",
                "Entertainment",
                "Cooking",
                "Fitness",
                "Gaming",
                "Music",
                "Vlogs",
              ].map((cat) => (
                <label
                  key={cat}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                    form.category === cat
                      ? "bg-red-600 border-red-600 text-white"
                      : "border-gray-700 bg-gray-900 text-gray-400 hover:border-red-500"
                  }`}
                >
                  <input
                    type="radio"
                    name="category"
                    value={cat}
                    checked={form.category === cat}
                    onChange={handleChange}
                    className="hidden"
                  />
                  <span className="text-sm font-medium">{cat}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Privacy & Settings */}
        {currentStep === 3 && (
          <>
            <div>
              <p className="text-gray-400 text-sm font-medium mb-3">
                Privacy Setting
              </p>
              <div className="space-y-2">
                {["PUBLIC", "PRIVATE", "UNLISTED"].map((p) => (
                  <label
                    key={p}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                      form.privacy === p
                        ? "bg-red-600 border-red-600 text-white"
                        : "border-gray-700 bg-gray-900 text-gray-400 hover:border-red-500"
                    }`}
                  >
                    <input
                      type="radio"
                      name="privacy"
                      value={p}
                      checked={form.privacy === p}
                      onChange={handleChange}
                      className="hidden"
                    />
                    <span className="text-sm font-medium">{p}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="text-gray-400 text-sm font-medium mb-3">
                Content Type
              </p>
              <div className="flex gap-3">
                {["VIDEO", "AUDIO"].map((type) => (
                  <label
                    key={type}
                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition flex-1 ${
                      form.contentType === type
                        ? "bg-red-600 border-red-600 text-white"
                        : "border-gray-700 bg-gray-900 text-gray-400 hover:border-red-500"
                    }`}
                  >
                    <input
                      type="radio"
                      name="contentType"
                      value={type}
                      checked={form.contentType === type}
                      onChange={handleChange}
                      className="hidden"
                    />
                    <span className="text-sm font-medium">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="text-gray-400 text-sm font-medium mb-3">Language</p>
              <div className="flex gap-3">
                {["Hindi", "English"].map((lang) => (
                  <label
                    key={lang}
                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition flex-1 ${
                      form.language === lang
                        ? "bg-red-600 border-red-600 text-white"
                        : "border-gray-700 bg-gray-900 text-gray-400 hover:border-red-500"
                    }`}
                  >
                    <input
                      type="radio"
                      name="language"
                      value={lang}
                      checked={form.language === lang}
                      onChange={handleChange}
                      className="hidden"
                    />
                    <span className="text-sm font-medium">{lang}</span>
                  </label>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-4 mt-8">
          <button
            type="button"
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className="flex items-center gap-2 px-6 py-3 rounded-lg border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            <ChevronLeft size={18} />
            Previous
          </button>

          <div className="flex-1" />

          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-2 px-8 py-3 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold transition"
          >
            {isLastStep ? "Update Video" : "Next"}
            {!isLastStep && <ChevronRight size={18} />}
          </button>
        </div>
      </form>
    </div>
  );
}
