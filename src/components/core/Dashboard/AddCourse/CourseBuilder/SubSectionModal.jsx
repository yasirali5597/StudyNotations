
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { RxCross1 } from "react-icons/rx";

import {
  createSubSection,
  updateSubSection,
} from "../../../../../services/operation/courseDetailsAPI";

import { setCourse } from "../../../../../slice/courseSlice";
import Upload from "../Upload";
import IconBtn from "../../../../comman/IconsBtn";

const SubSectionModal = ({
  modalData,
  setModalData,
  add = false,
  view = false,
  edit = false,
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    getValues,
    reset,
  } = useForm();

  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const { course } = useSelector((state) => state.course);
  const { token } = useSelector((state) => state.auth);

  // For Add, modalData is the section ID.
  // For Edit/View, modalData is the subsection object.
 const sectionId =
  typeof modalData === "string"
    ? modalData
    : add
    ? modalData?._id          // add: modalData = poora section
    : modalData?.sectionId;   // edit/view: {...subSection, sectionId}

  // Fill the form when viewing or editing a lecture.
  useEffect(() => {
    if (view || edit) {
      reset({
        lectureTitle: modalData?.title || "",
        lectureDesc: modalData?.description || "",
        lectureVideo: "",
      });
    }
  }, [view, edit, modalData, reset]);

  const closeModal = () => {
    if (loading) return;
    setModalData(null);
    // onclose?.(null);
  };

  const isFormUpdated = (data) => {
    return (
      data.lectureTitle !== (modalData?.title || "") ||
      data.lectureDesc !== (modalData?.description || "") ||
      Boolean(data.lectureVideo?.length)
    );
  };

  // Update an existing lecture.
  const handleEditSubSection = async (data) => {
    if (!modalData?._id || !sectionId) {
      toast.error("Section or lecture ID is missing");
      return;
    }

    const formData = new FormData();

    formData.append("sectionId", sectionId);
    formData.append("subSectionId", modalData._id);

    if (data.lectureTitle !== modalData.title) {
      formData.append("title", data.lectureTitle);
    }

    if (data.lectureDesc !== modalData.description) {
      formData.append("description", data.lectureDesc);
    }

    const videoFile = Array.isArray(data.lectureVideo)
      ? data.lectureVideo[0]
      : data.lectureVideo?.[0] || data.lectureVideo;

    if (videoFile instanceof File) {
      formData.append("videoFile", videoFile);
    }

    try {
      setLoading(true);

      const result = await updateSubSection(formData, token);

      if (result) {
        // Update the matching section if the API returns
        // the updated section object.
        if (result._id || result.id) {
          const updatedCourseContent = (
            course?.courseContent || []
          ).map((section) =>
            String(section._id || section.id) === String(sectionId)
              ? result
              : section
          );

          dispatch(
            setCourse({
              ...course,
              courseContent: updatedCourseContent,
            })
          );
        }

        toast.success("Lecture updated successfully");
        setModalData(null);
      }
    } catch (error) {
      console.error("UPDATE SUBSECTION ERROR:", error);
      toast.error("Failed to update lecture");
    } finally {
      setLoading(false);
    }
  };

  // Add a new lecture.
  const handleAddSubSection = async (data) => {
    if (!sectionId) {
      toast.error("Section ID is missing");
      return;
    }

    const videoFile = Array.isArray(data.lectureVideo)
      ? data.lectureVideo[0]
      : data.lectureVideo?.[0] || data.lectureVideo;

    if (!(videoFile instanceof File)) {
      toast.error("Please upload a lecture video");
      return;
    }

    const formData = new FormData();

    formData.append("sectionId", sectionId);
    formData.append("title", data.lectureTitle);
    formData.append("description", data.lectureDesc);
    formData.append("videoFile", videoFile);

    try {
      setLoading(true);

      const updatedSection = await createSubSection(
        formData,
        token
      );

      if (!updatedSection) return;

      const updatedCourseContent = (
        course?.courseContent || []
      ).map((section) =>
        String(section._id || section.id) === String(sectionId)
          ? updatedSection
          : section
      );

      dispatch(
        setCourse({
          ...course,
          courseContent: updatedCourseContent,
        })
      );

      toast.success("Lecture added successfully");
      setModalData(null);
    } catch (error) {
      console.error("ADD SUBSECTION ERROR:", error);
      toast.error("Failed to add lecture");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    if (view || loading) return;

    if (!data.lectureTitle?.trim()) {
      toast.error("Lecture title is required");
      return;
    }

    if (!data.lectureDesc?.trim()) {
      toast.error("Lecture description is required");
      return;
    }

    if (edit) {
      if (!isFormUpdated(data)) {
        toast.error("No changes made to the form");
        return;
      }

      await handleEditSubSection(data);
      return;
    }

    await handleAddSubSection(data);
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={closeModal}
    >
      <div
        className="w-full max-w-[700px] max-h-[90vh] overflow-y-auto rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="mb-6 flex items-center justify-between border-b border-gray-700 pb-4">
          <h2 className="text-xl font-semibold text-white">
            {view
              ? "View Lecture"
              : edit
              ? "Edit Lecture"
              : "Add Lecture"}
          </h2>

          <button
            type="button"
            onClick={closeModal}
            disabled={loading}
            className="text-xl text-gray-300 hover:text-white disabled:opacity-50"
            aria-label="Close modal"
          >
            <RxCross1 />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Video Upload */}
          <div className="mb-6">
            <Upload
              name="lectureVideo"
              label="Lecture Video"
              register={register}
              setValue={setValue}
              errors={errors}
              video={true}
              viewData={view ? modalData?.videoUrl : null}
              editData={edit ? modalData?.videoUrl : null}
            />
          </div>

          {/* Lecture Title */}
          <div className="mb-5">
            <label
              htmlFor="lectureTitle"
              className="mb-2 block text-lg font-semibold text-gray-300"
            >
              Lecture Title
            </label>

            <input
              id="lectureTitle"
              type="text"
              placeholder="Enter Lecture Title"
              disabled={view || loading}
              {...register("lectureTitle", {
                required: "Lecture title is required",
              })}
              className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-yellow-400 disabled:opacity-70"
            />

            {errors.lectureTitle && (
              <p className="mt-1 text-sm text-pink-400">
                {errors.lectureTitle.message}
              </p>
            )}
          </div>

          {/* Lecture Description */}
          <div className="mb-6">
            <label
              htmlFor="lectureDesc"
              className="mb-2 block text-lg font-semibold text-gray-300"
            >
              Lecture Description
            </label>

            <textarea
              id="lectureDesc"
              rows={4}
              placeholder="Enter Lecture Description"
              disabled={view || loading}
              {...register("lectureDesc", {
                required: "Lecture description is required",
              })}
              className="min-h-[130px] w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-yellow-400 disabled:opacity-70"
            />

            {errors.lectureDesc && (
              <p className="mt-1 text-sm text-pink-400">
                {errors.lectureDesc.message}
              </p>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-3 border-t border-gray-700 pt-5">
            <button
              type="button"
              onClick={closeModal}
              disabled={loading}
              className="rounded-lg border border-gray-600 px-5 py-2 text-gray-200 hover:bg-gray-800 disabled:opacity-50"
            >
              Cancel
            </button>

            {!view && (
              <IconBtn
                type="submit"
                text={
                  loading
                    ? "Saving..."
                    : edit
                    ? "Save Changes"
                    : "Add Lecture"
                }
                disabled={loading}
              />
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubSectionModal;
