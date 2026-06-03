import { useState } from "react";
import {
  UploadCloud,
  ImageIcon,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function UploadVideo() {
  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Education",
    tags: "",
    privacy: "PUBLIC",
    contentType: "VIDEO",
    transcript: "",
    video: null,
    thumbnail: null,
    language: "Hindi",
    autoQuiz: true,
    difficulty: "medium",
    questionCount: 5,
  });

  const [videoPreview, setVideoPreview] = useState(null);
  const [thumbPreview, setThumbPreview] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadSpeed, setUploadSpeed] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [uploadedSize, setUploadedSize] = useState(0);
  const [totalSize, setTotalSize] = useState(0);

  const handleChange = (e) => {
    const { name, value, files, type, checked } = e.target;

    if (files) {
      const file = files[0];

      if (name === "video") {
        setVideoPreview(URL.createObjectURL(file));
      }

      if (name === "thumbnail") {
        setThumbPreview(URL.createObjectURL(file));
      }

      setForm({ ...form, [name]: file });
    } else if (type === "checkbox") {
      setForm({ ...form, [name]: checked });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const navigate = useNavigate();

  // Format bytes to readable format
  const formatBytes = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Format time
  const formatTime = (seconds) => {
    if (seconds < 60) return `${Math.ceil(seconds)}s`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ${Math.ceil(seconds % 60)}s`;
  };

  // ===== VALIDATION BEFORE UPLOAD =====
  const validateBeforeUpload = () => {
    // Check Step 1 - Basic Info
    if (!form.title.trim()) {
      alert("❌ Title is required");
      setCurrentStep(1);
      return false;
    }
    if (form.title.length < 5) {
      alert("❌ Title must be at least 5 characters");
      setCurrentStep(1);
      return false;
    }

    if (!form.description.trim()) {
      alert("❌ Description is required");
      setCurrentStep(1);
      return false;
    }
    if (form.description.length < 10) {
      alert("❌ Description must be at least 10 characters");
      setCurrentStep(1);
      return false;
    }

    if (!form.tags.trim()) {
      alert("❌ Tags are required");
      setCurrentStep(1);
      return false;
    }

    // Check Step 2 - Media
    if (!form.video) {
      alert("❌ Video file is required");
      setCurrentStep(2);
      return false;
    }

    if (!form.thumbnail) {
      alert("❌ Thumbnail is required");
      setCurrentStep(2);
      return false;
    }

    // Check Step 3 - Settings
    if (!form.category) {
      alert("❌ Category is required");
      setCurrentStep(3);
      return false;
    }

    if (!form.privacy) {
      alert("❌ Privacy setting is required");
      setCurrentStep(3);
      return false;
    }

    if (!form.contentType) {
      alert("❌ Content type is required");
      setCurrentStep(3);
      return false;
    }

    if (!form.language) {
      alert("❌ Language is required");
      setCurrentStep(3);
      return false;
    }

    return true;
  };

  // ===== MAIN UPLOAD HANDLER =====
  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("🚀 Upload button clicked!");

    // 1. VALIDATE ALL STEPS
    if (!validateBeforeUpload()) {
      console.log("❌ Validation failed");
      return;
    }

    console.log("✅ All validation passed!");

    // 2. CHECK USER
    const user = JSON.parse(localStorage.getItem("user"));

    if (!user || !user.channelId) {
      alert("❌ Channel not found. Please create a channel first.");
      return;
    }

    console.log("✅ User found:", user.channelId);

    // 3. PREPARE FORM DATA
    const formData = new FormData();

    formData.append("title", form.title);
    formData.append("description", form.description);
    formData.append("category", form.category);
    formData.append("language", form.language.toLowerCase());
    formData.append("privacy", form.privacy);
    formData.append("contentType", form.contentType);
    formData.append("tags", form.tags);

    if (form.transcript) {
      formData.append("transcript", form.transcript);
    }

    formData.append("video", form.video);
    formData.append("thumbnail", form.thumbnail);
    formData.append("channelId", String(user.channelId));

    console.log("✅ Form data prepared");

    // 4. START UPLOAD
    setIsUploading(true);
    setUploadProgress(0);
    setUploadedSize(0);

    let total = 0;
    if (form.video) total += form.video.size;
    if (form.thumbnail) total += form.thumbnail.size;
    setTotalSize(total);

    console.log("📤 Starting upload...");

    // 5. SEND TO SERVER
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "http://localhost:8081/api/videos/upload");

    // Track upload progress with dynamic calculations
    let lastTime = Date.now();
    let lastLoaded = 0;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const currentTime = Date.now();
        const timeDiff = (currentTime - lastTime) / 1000;
        const loadedDiff = event.loaded - lastLoaded;

        if (timeDiff > 0) {
          const speed = loadedDiff / timeDiff / 1024;
          setUploadSpeed(speed);

          const remainingBytes = event.total - event.loaded;
          const remainingTime = remainingBytes / (speed * 1024);
          setTimeRemaining(remainingTime);
        }

        const percent = Math.round((event.loaded / event.total) * 100);
        setUploadProgress(percent);
        setUploadedSize(event.loaded);

        console.log(`📊 Progress: ${percent}%`);

        lastTime = currentTime;
        lastLoaded = event.loaded;
      }
    };

    xhr.onload = () => {
      if (xhr.status === 200) {
        console.log("✅ Upload successful!");
        setUploadSuccess(true);
        setUploadProgress(100);

        setForm({
          title: "",
          description: "",
          category: "Education",
          tags: "",
          privacy: "PUBLIC",
          contentType: "VIDEO",
          transcript: "",
          video: null,
          thumbnail: null,
          language: "Hindi",
          autoQuiz: true,
          difficulty: "medium",
          questionCount: 5,
        });

        setVideoPreview(null);
        setThumbPreview(null);

        setTimeout(() => {
          console.log("🔄 Redirecting to dashboard...");
          navigate("/user-dashboard/my-videos");
        }, 2000);
      } else {
        console.error("❌ Upload failed:", xhr.statusText);
        alert("❌ Upload failed: " + xhr.statusText);
        setIsUploading(false);
      }
    };

    xhr.onerror = () => {
      console.error("❌ Upload error - Connection failed");
      alert("❌ Upload error - Check your internet connection");
      setIsUploading(false);
    };

    xhr.send(formData);
  };

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const isStep1Valid = form.title && form.description && form.tags;
  const isStep2Valid = form.video && form.thumbnail;
  const isStep3Valid = form.category && form.privacy && form.contentType;

  const getStepValidation = () => {
    if (currentStep === 1) return isStep1Valid;
    if (currentStep === 2) return isStep2Valid;
    if (currentStep === 3) return isStep3Valid;
    return true;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-5xl font-bold text-white mb-3 tracking-tight">
            🎥 Upload Video
          </h1>
          <p className="text-gray-400 text-lg">
            Share your content with the world
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex justify-between mb-4">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`flex items-center justify-center w-12 h-12 rounded-full font-semibold text-sm transition-all duration-300 ${
                  step <= currentStep
                    ? "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg shadow-red-500/50"
                    : "bg-gray-700 text-gray-400"
                }`}
              >
                {step}
              </div>
            ))}
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-600 to-red-500 transition-all duration-300"
              style={{ width: `${(currentStep / 4) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Main Form Container */}
        <div className="bg-gradient-to-b from-gray-900 to-gray-950 rounded-2xl border border-gray-800 shadow-2xl overflow-hidden">
          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* STEP 1: Basic Information */}
            {currentStep === 1 && (
              <div className="space-y-8 animate-fadeIn">
                <h2 className="text-2xl font-bold text-white">
                  Basic Information
                </h2>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-3">
                      Video Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      required
                      minLength={5}
                      maxLength={300}
                      placeholder="Enter an engaging title for your video"
                      className="w-full px-4 py-3 rounded-lg bg-gray-800/50 border border-gray-700 text-white placeholder-gray-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/30 outline-none transition-all"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      {form.title.length}/300 characters
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-3">
                      Description *
                    </label>
                    <textarea
                      name="description"
                      rows={4}
                      value={form.description}
                      onChange={handleChange}
                      required
                      minLength={10}
                      maxLength={1000}
                      placeholder="Describe what your video is about..."
                      className="w-full px-4 py-3 rounded-lg bg-gray-800/50 border border-gray-700 text-white placeholder-gray-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/30 outline-none transition-all resize-none"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      {form.description.length}/1000 characters
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-3">
                      Tags *
                    </label>
                    <input
                      type="text"
                      name="tags"
                      value={form.tags}
                      onChange={handleChange}
                      required
                      maxLength={500}
                      placeholder="python, tutorial, coding (separated by commas)"
                      className="w-full px-4 py-3 rounded-lg bg-gray-800/50 border border-gray-700 text-white placeholder-gray-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/30 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-3">
                      Transcript (Optional)
                    </label>
                    <textarea
                      name="transcript"
                      value={form.transcript}
                      onChange={handleChange}
                      maxLength={300}
                      minLength={20}
                      placeholder="Add transcript of your video (optional)"
                      className="w-full px-4 py-3 rounded-lg bg-gray-800/50 border border-gray-700 text-white placeholder-gray-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/30 outline-none transition-all resize-none"
                      rows={3}
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      {form.transcript.length}/300 characters
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Media Upload */}
            {currentStep === 2 && (
              <div className="space-y-8 animate-fadeIn">
                <h2 className="text-2xl font-bold text-white">Upload Media</h2>

                <div className="space-y-8">
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-3">
                      Upload Video *
                    </label>
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-700 rounded-xl p-8 cursor-pointer hover:border-red-500 hover:bg-red-500/5 transition-all group">
                      <UploadCloud
                        size={48}
                        className="text-gray-500 group-hover:text-red-500 transition-colors mb-3"
                      />
                      <p className="text-gray-300 font-medium text-center">
                        Click to upload video
                      </p>
                      <p className="text-gray-500 text-sm mt-2">
                        MP4, WebM, or other video formats
                      </p>
                      <input
                        type="file"
                        name="video"
                        accept="video/*,audio/*"
                        onChange={handleChange}
                        className="hidden"
                      />
                    </label>

                    {videoPreview && (
                      <div className="mt-4">
                        <p className="text-sm text-gray-400 mb-2 font-medium">
                          ✅ Video Preview:
                        </p>
                        <video
                          src={videoPreview}
                          controls
                          className="w-full rounded-lg border border-gray-700 bg-black shadow-lg"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-3">
                      Thumbnail *
                    </label>
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-700 rounded-xl p-8 cursor-pointer hover:border-red-500 hover:bg-red-500/5 transition-all group">
                      <ImageIcon
                        size={48}
                        className="text-gray-500 group-hover:text-red-500 transition-colors mb-3"
                      />
                      <p className="text-gray-300 font-medium text-center">
                        Upload thumbnail
                      </p>
                      <p className="text-gray-500 text-sm mt-2">
                        PNG, JPG, or WebP (1280x720 recommended)
                      </p>
                      <input
                        type="file"
                        name="thumbnail"
                        accept="image/*"
                        onChange={handleChange}
                        className="hidden"
                      />
                    </label>

                    {thumbPreview && (
                      <div className="mt-4">
                        <p className="text-sm text-gray-400 mb-2 font-medium">
                          ✅ Thumbnail Preview:
                        </p>
                        <img
                          src={thumbPreview}
                          alt="Thumbnail preview"
                          className="w-full max-h-64 object-cover rounded-lg border border-gray-700 shadow-lg"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Content Settings */}
            {currentStep === 3 && (
              <div className="space-y-8 animate-fadeIn">
                <h2 className="text-2xl font-bold text-white">
                  Content Settings
                </h2>

                <div className="space-y-8">
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-4">
                      Category *
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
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
                          className={`flex items-center gap-2 p-3 rounded-lg border transition-all cursor-pointer ${
                            form.category === cat
                              ? "border-red-500 bg-red-500/10 text-red-400"
                              : "border-gray-700 bg-gray-800/30 text-gray-300 hover:border-gray-600"
                          }`}
                        >
                          <input
                            type="radio"
                            name="category"
                            value={cat}
                            checked={form.category === cat}
                            onChange={handleChange}
                            className="accent-red-600 w-4 h-4"
                          />
                          <span className="text-sm font-medium">{cat}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-4">
                      Privacy *
                    </label>
                    <div className="space-y-3">
                      {["PUBLIC", "PRIVATE", "UNLISTED"].map((p) => (
                        <label
                          key={p}
                          className={`flex items-center gap-3 p-4 rounded-lg border transition-all cursor-pointer ${
                            form.privacy === p
                              ? "border-red-500 bg-red-500/10"
                              : "border-gray-700 bg-gray-800/30 hover:border-gray-600"
                          }`}
                        >
                          <input
                            type="radio"
                            name="privacy"
                            value={p}
                            checked={form.privacy === p}
                            onChange={handleChange}
                            className="accent-red-600 w-4 h-4"
                          />
                          <div>
                            <p className="text-sm font-medium text-gray-300">
                              {p}
                            </p>
                            <p className="text-xs text-gray-500">
                              {p === "PUBLIC" &&
                                "Anyone can find and watch this video"}
                              {p === "PRIVATE" &&
                                "Only you can watch this video"}
                              {p === "UNLISTED" &&
                                "Only people with the link can watch"}
                            </p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div>
                      <label className="block text-sm font-semibold text-gray-300 mb-4">
                        Content Type *
                      </label>
                      <div className="space-y-3">
                        {["VIDEO", "AUDIO"].map((type) => (
                          <label
                            key={type}
                            className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer ${
                              form.contentType === type
                                ? "border-red-500 bg-red-500/10"
                                : "border-gray-700 bg-gray-800/30 hover:border-gray-600"
                            }`}
                          >
                            <input
                              type="radio"
                              name="contentType"
                              value={type}
                              checked={form.contentType === type}
                              onChange={handleChange}
                              className="accent-red-600 w-4 h-4"
                            />
                            <span className="text-sm font-medium text-gray-300">
                              {type}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-300 mb-4">
                        Language *
                      </label>
                      <div className="space-y-3">
                        {["Hindi", "English"].map((lang) => (
                          <label
                            key={lang}
                            className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer ${
                              form.language === lang
                                ? "border-red-500 bg-red-500/10"
                                : "border-gray-700 bg-gray-800/30 hover:border-gray-600"
                            }`}
                          >
                            <input
                              type="radio"
                              name="language"
                              value={lang}
                              checked={form.language === lang}
                              onChange={handleChange}
                              className="accent-red-600 w-4 h-4"
                            />
                            <span className="text-sm font-medium text-gray-300">
                              {lang}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: Advanced Options & UPLOAD BUTTON */}
            {currentStep === 4 && (
              <div className="space-y-8 animate-fadeIn">
                <h2 className="text-2xl font-bold text-white">
                  Advanced Options
                </h2>

                <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-6 space-y-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="autoQuiz"
                      checked={form.autoQuiz}
                      onChange={handleChange}
                      className="accent-red-600 w-4 h-4"
                    />
                    <div>
                      <p className="text-sm font-semibold text-gray-300">
                        Enable Auto Quiz
                      </p>
                      <p className="text-xs text-gray-500">
                        Generate questions from your content
                      </p>
                    </div>
                  </label>

                  {form.autoQuiz && (
                    <div className="space-y-4 mt-4 pt-4 border-t border-gray-700">
                      <div>
                        <label className="block text-sm font-semibold text-gray-300 mb-3">
                          Difficulty
                        </label>
                        <select
                          name="difficulty"
                          value={form.difficulty}
                          onChange={handleChange}
                          className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-gray-300 focus:border-red-500 focus:outline-none transition-colors"
                        >
                          <option value="easy">Easy</option>
                          <option value="medium">Medium</option>
                          <option value="hard">Hard</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-300 mb-3">
                          Number of Questions:{" "}
                          <span className="text-red-500">
                            {form.questionCount}
                          </span>
                        </label>
                        <input
                          type="range"
                          name="questionCount"
                          min="1"
                          max="10"
                          value={form.questionCount}
                          onChange={handleChange}
                          className="w-full accent-red-600 cursor-pointer"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* UPLOAD BUTTON - THIS IS THE KEY! */}
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mt-8">
                  <p className="text-sm text-blue-400 mb-4">
                    ✅ Ready to upload? Click the button below to submit your
                    video.
                  </p>

                  <button
                    type="submit"
                    disabled={isUploading}
                    className={`w-full px-8 py-4 rounded-lg font-semibold text-white transition-all shadow-lg flex items-center justify-center gap-2 ${
                      isUploading
                        ? "bg-gray-600 cursor-not-allowed opacity-60"
                        : "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 hover:shadow-red-500/50"
                    }`}
                  >
                    {isUploading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Uploading Video...
                      </>
                    ) : (
                      <>
                        <UploadCloud size={20} />
                        Upload Video
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 pt-6 border-t border-gray-800 mt-8">
              <button
                type="button"
                onClick={prevStep}
                disabled={currentStep === 1}
                className="flex items-center gap-2 px-6 py-3 rounded-lg bg-gray-800 text-gray-300 font-medium hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={20} />
                Previous
              </button>

              {currentStep < 4 && (
                <button
                  type="button"
                  onClick={nextStep}
                  disabled={!getStepValidation()}
                  className="flex items-center gap-2 ml-auto px-6 py-3 rounded-lg bg-gradient-to-r from-red-600 to-red-700 text-white font-medium hover:from-red-700 hover:to-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Next
                  <ChevronRight size={20} />
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Dynamic Upload Progress Modal */}
      {isUploading && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-b from-gray-900 to-gray-950 border border-gray-800 p-8 rounded-2xl text-center shadow-2xl w-96">
            {!uploadSuccess ? (
              <>
                <div className="relative w-40 h-40 mx-auto mb-8">
                  <svg
                    className="w-full h-full transform -rotate-90"
                    viewBox="0 0 140 140"
                  >
                    <circle
                      cx="70"
                      cy="70"
                      r="60"
                      stroke="#374151"
                      strokeWidth="6"
                      fill="none"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r="60"
                      stroke="url(#progressGradient)"
                      strokeWidth="6"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 60}`}
                      strokeDashoffset={`${2 * Math.PI * 60 * (1 - uploadProgress / 100)}`}
                      strokeLinecap="round"
                      style={{ transition: "stroke-dashoffset 0.3s ease" }}
                    />
                    <defs>
                      <linearGradient
                        id="progressGradient"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor="#dc2626" />
                        <stop offset="100%" stopColor="#b91c1c" />
                      </linearGradient>
                    </defs>
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-4xl font-bold text-white">
                      {uploadProgress}%
                    </div>
                  </div>
                </div>

                <div className="w-full bg-gray-700 rounded-full h-2 mb-6 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 to-red-500 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6 text-sm">
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-gray-500 text-xs">Uploaded</p>
                    <p className="text-white font-semibold">
                      {formatBytes(uploadedSize)}
                    </p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-gray-500 text-xs">Speed</p>
                    <p className="text-white font-semibold">
                      {uploadSpeed.toFixed(1)} KB/s
                    </p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-gray-500 text-xs">Remaining</p>
                    <p className="text-white font-semibold">
                      {formatTime(timeRemaining)}
                    </p>
                  </div>
                </div>

                <p className="text-gray-400 text-sm mb-2">
                  Total: {formatBytes(uploadedSize)} / {formatBytes(totalSize)}
                </p>

                <p className="text-gray-300 font-semibold text-lg">
                  Uploading...
                </p>
                <p className="text-gray-500 text-xs mt-2">
                  Please don't refresh the page
                </p>
              </>
            ) : (
              <>
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-10 h-10 text-green-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <h2 className="text-green-400 text-2xl font-semibold mb-2">
                  Upload Successful! ✅
                </h2>
                <p className="text-gray-400 text-sm">
                  Redirecting to your videos...
                </p>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
