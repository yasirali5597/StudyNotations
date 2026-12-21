import * as Icons from "react-icons/vsc"
import { useDispatch } from "react-redux"
import { NavLink, matchPath, useLocation } from "react-router-dom"
import { resetCourseState } from "../../../slice/courseSlice"

export default function SidebarLink({ link }) {
  const Icon = link.icon ? Icons[link.icon] : null

  const location = useLocation()
  const dispatch = useDispatch()

  const matchRoute = (route) =>
    route
      ? matchPath({ path: route, end: true }, location.pathname)
      : false

  if (!link.path) {
    console.error("Sidebar link is missing its path:", link)
    return null
  }

  if (link.icon && !Icon) {
    console.warn("Invalid sidebar icon:", link.icon)
  }

  return (
    <NavLink
      to={link.path}
      onClick={() => dispatch(resetCourseState())}
      className={`relative px-8 py-2 text-sm font-medium transition-all duration-200 ${
        matchRoute(link.path)
          ? "bg-yellow-800 text-yellow-50"
          : "bg-opacity-0 text-gray-400"
      }`}
    >
      <span
        className={`absolute left-0 top-0 h-full w-[0.15rem] bg-yellow-50 ${
          matchRoute(link.path) ? "opacity-100" : "opacity-0"
        }`}
      />

      <div className="flex items-center gap-x-2">
        {Icon && <Icon className="text-lg" />}
        <span>{link.name}</span>
      </div>
    </NavLink>
  )
}