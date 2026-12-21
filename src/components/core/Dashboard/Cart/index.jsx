// import { useSelector } from "react-redux"
// import RenderCartCourses from "./RenderCartCourse";
// import RenderTotalAmount from "./RenderTotalAmount";



// export default function Cart() {

//     const {total, totalItems} = useSelector((state)=>state.auth);


//     return (
//         <div className="text-white">
//             <h1> Your Cart</h1> 
//             <p>{totalItems} Courses in Cart</p>

//             {total > 0 
//             ? (<div>
//                 <RenderCartCourses />
//                 <RenderTotalAmount />
//             </div>)
//             : (<p>Your Cart is Empty</p>)}
//         </div>
//     )
// }




import {useSelector } from "react-redux"
import RenderCartCourses from "./RenderCartCourse"
import RenderTotalAmount from "./RenderTotalAmount"


export default function Cart() {
    const {total , totalItems } = useSelector((state)=>state.cart)


    return (
        <>
            <div>
                <h1 className="text-3xl font-semibold text-gray-500 mb-4">Your Cart</h1>-
                <p className="border-b border-b-gra-400 pb-2 font-semibold text-gray-400">
                    {totalItems} Courses in Cart 
                </p>
                {
                    total > 0 ? (
                        <div className="mt-8 flex-col-reverse items-start gap-y-6 lg:flex lg:flex-row lg:items-start lg:gap-x-6 lg:gap-y-0">
                            <RenderCartCourses/>
                            <RenderTotalAmount/>

                        </div>
                ): (
                    <p className="mt-14 text-center text-3xl text-gray-100 "> Your Cart is empty </p>
                )}
            </div>
        </>
        





    )
}
