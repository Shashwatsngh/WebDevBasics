import React, { useState, useRef, useEffect } from "react";
import { SlCalender } from "react-icons/sl";
import { RiDeleteBinLine } from "react-icons/ri";
import { FaStar } from "react-icons/fa";
import { MdFilterList } from "react-icons/md";
import { FaTags } from "react-icons/fa";
import { FcTodoList } from "react-icons/fc";
import { BsCalendarDay } from "react-icons/bs";
import { HiMenu, HiX } from "react-icons/hi";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const Navbar = ({
  priority,
  setPriority,
  status,
  setStatus,
  tag,
  setTag,
  date,
  setDate,
  deleted,
  setDeleted,
  search,
  setSearch,
  mobileMenuOpen,
  setMobileMenuOpen,
}) => {
  const today = new Date().toISOString().split("T")[0];

  // Refs for search inputs
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  // Global keydown listener for auto-focus
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Check if user is typing (not using special keys)
      const isTyping =
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        event.key.length === 1 &&
        event.key.match(/[a-zA-Z0-9\s]/);

      // Check if user is not already focused on an input/textarea/select
      const activeElement = document.activeElement;
      const isInputFocused =
        activeElement.tagName === "INPUT" ||
        activeElement.tagName === "TEXTAREA" ||
        activeElement.tagName === "SELECT";

      if (isTyping && !isInputFocused) {
        // Focus appropriate search input based on screen size
        const isMobile = window.innerWidth < 1024;

        if (isMobile && mobileSearchRef.current) {
          mobileSearchRef.current.focus();
          // Add the typed character to search
          setSearch(event.key);
        } else if (!isMobile && desktopSearchRef.current) {
          desktopSearchRef.current.focus();
          // Add the typed character to search
          setSearch(event.key);
        }
      }
    };

    // Add event listener
    document.addEventListener("keydown", handleKeyDown);

    // Cleanup
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [setSearch]);

  return (
    <div
      className="sticky top-0 w-full text-white border-b border-neutral-800 bg-slate-900 shadow-md"
      onClick={() => setMobileMenuOpen(false)}
    >
      {/* Desktop Layout */}
      <div className="hidden lg:flex justify-between items-center h-auto p-3 xl:p-5">
        {/* Logo */}
        <h1 className="font-extrabold text-2xl xl:text-3xl flex gap-2 flex-shrink-0">
          <FcTodoList className="h-8 w-8 xl:h-10 xl:w-10" />
          To-Do List
        </h1>

        {/* Search */}
        <input
          ref={desktopSearchRef}
          type="text"
          placeholder="Search"
          className="autofocus bg-slate-600 w-48 xl:w-64 h-10 rounded p-2 mx-2 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-shrink-0"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="flex gap-3 xl:gap-6 text-sm xl:text-base font-semibold">
          {/* show deleted tasks */}
          <button
            onClick={(e) => {
              setDeleted(!deleted);
            }}
            className="flex flex-col justify-center items-center gap-1 h-auto w-auto flex-shrink-0"
          >
            <RiDeleteBinLine className="h-6 w-6 xl:h-7 xl:w-7" />
            <p className="bg-slate-600 text-white px-2 py-1 rounded text-xs xl:text-sm whitespace-nowrap">
              {deleted ? "Show Tasks" : "Show Deleted"}
            </p>
          </button>

          {/* filter by date */}
          <div className="flex flex-col justify-center items-center gap-1 flex-shrink-0">
            <BsCalendarDay className="h-6 w-6 xl:h-7 xl:w-7 text-white" />
            <DatePicker
              selected={date ? new Date(date) : null}
              onChange={(date) => setDate(date.toISOString().split("T")[0])}
              className="bg-slate-600 text-white h-7 xl:h-8 rounded w-20 xl:w-24 text-center p-1 text-xs xl:text-sm"
              popperClassName="z-50"
              popperPlacement="bottom-end"
              portalId="root"
            />
          </div>

          {/* filter by priority */}
          <div className="flex flex-col items-center gap-1 flex-shrink-0">
            <FaStar className="h-6 w-6 xl:h-7 xl:w-7" />
            <select
              name="priority"
              className="h-7 xl:h-8 w-17 xl:w-21 rounded bg-slate-600 text-white text-center p-1 text-xs xl:text-sm"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="All">All</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* filter by status */}
          <div className="flex flex-col items-center justify-center gap-1 flex-shrink-0">
            <MdFilterList className="h-6 w-6 xl:h-7 xl:w-7" />
            <select
              name="status"
              className="w-16 xl:w-20 h-7 xl:h-8 rounded bg-slate-600 text-white text-center p-1 text-xs xl:text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="All">All</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
            </select>
          </div>

          {/* filter by tag */}
          <div className="flex flex-col items-center justify-center gap-2">
            <FaTags className="h-7 w-7" />
            <select
              name="tag"
              id=""
              className="h-7 w-auto rounded bg-slate-600 text-white items-center justify-center p-1"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
            >
              <option value="All">All</option>
              <option value="Work">Work</option>
              <option value="Personal">Personal</option>
              <option value="Home">Home</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="lg:hidden relative">
        {/* Mobile Header */}
        <div
          className="flex justify-between items-center p-4"
          onClick={() => setMobileMenuOpen(false)}
        >
          {/* Logo */}
          <h1 className="font-extrabold text-xl flex gap-3 items-center">
            <FcTodoList className="h-8 w-8" />
            To-Do List
          </h1>

          {/* Hamburger Menu Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMobileMenuOpen(!mobileMenuOpen);
            }}
            className="p-2"
          >
            {mobileMenuOpen ? (
              <HiX className="h-6 w-6" />
            ) : (
              <HiMenu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Search */}
        <div className="px-4 pb-4" onClick={(e) => e.stopPropagation()}>
          <input
            ref={mobileSearchRef}
            type="text"
            placeholder="Search"
            className="bg-slate-600 w-full h-10 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div
            className="absolute right-4 top-full bg-slate-800 border border-neutral-700 rounded-lg shadow-xl p-3 w-56 z-50"
            onClick={(e) => e.stopPropagation()}
          >
            <strong className="block text-sm mb-3 text-center">Filters</strong>

            {/* show deleted tasks */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs flex items-center gap-1">
                <RiDeleteBinLine className="h-4 w-4" />
                Tasks
              </span>
              <button
                onClick={(e) => {
                  setDeleted(!deleted);
                }}
                className="px-2 py-1 bg-slate-600 hover:bg-slate-500 rounded text-xs"
              >
                <p className="bg-slate-600">{deleted ? "Show All" : "Show Deleted"}</p>
              </button>
            </div>

            {/* filter by date */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs flex items-center gap-1">
                <BsCalendarDay className="h-4 w-4" />
                Date
              </span>
              <DatePicker
                selected={date ? new Date(date) : null}
                onChange={(date) => setDate(date.toISOString().split("T")[0])}
                className="bg-slate-600 text-white h-6 rounded px-1 w-20 text-xs"
                popperClassName="z-50"
                popperPlacement="bottom-end"
                portalId="root"
              />
            </div>

            {/* filter by priority */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs flex items-center gap-1">
                <FaStar className="h-4 w-4" />
                Priority
              </span>
              <select
                name="priority"
                className="bg-slate-600 text-white h-6 rounded px-1 w-20 text-xs"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="All">All</option>
                <option value="High">High</option>
                <option value="Medium">Med</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {/* filter by status */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs flex items-center gap-1">
                <MdFilterList className="h-4 w-4" />
                Status
              </span>
              <select
                name="status"
                className="bg-slate-600 text-white h-6 rounded px-1 w-20 text-xs"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="All">All</option>
                <option value="Completed">Done</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">Progress</option>
              </select>
            </div>

            {/* filter by tag */}
            <div className="flex items-center justify-between">
              <span className="text-xs flex items-center gap-1">
                <FaTags className="h-4 w-4" />
                Tag
              </span>
              <select
                name="tag"
                className="bg-slate-600 text-white h-6 rounded px-1 w-20 text-xs"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
              >
                <option value="All">All</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Home">Home</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
