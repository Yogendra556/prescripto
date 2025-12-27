import React, { useContext, useEffect, useState } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'

const DoctorProfile = () => {

  const { backendUrl,dToken, DoctorProfile, setDoctorProfile, getProfile } = useContext(DoctorContext)
  const { currency} = useContext(AppContext)

  const [isEdit, setIsEdit] = useState(false)

  const updateProfile = async () => {
    console.log(DoctorProfile)
    try {

      const updateData = {
        address: DoctorProfile.address,
        fees: DoctorProfile.fees,
        available: DoctorProfile.available
      }

      const { data } = await axios.post(backendUrl + '/api/doctor/update-profile', updateData , { headers: { dToken } })
      if (data.success) {
        toast.success(data.message)
        setIsEdit(false)
        getProfile()
      }
      else {
        toast.error(data.message)
      }

    } catch (error) {
      console.log(error)
      toast.error(error.message)
    }
  }

  useEffect(() => {
    getProfile()

  }, [dToken])

  return DoctorProfile && (
    <div>

      <div className='flex flex-col gap-4 m-5'>
        <div className=''>
          <img className='bg-[#5f6fff] w-full rounded-lg sm:max-w-64' src={DoctorProfile.image} alt="" />
        </div>
        <div className='flex-1 border border-stone-100 rounded-lg p-8 py-7 bg-white'>
          <p className='flex items-center gap-2 text-3xl font-medium text-gray-700'>{DoctorProfile.name}</p>
          <div className='flex items-center gap-2 mt-1 text-gray-600'>
            <p>{DoctorProfile.degree} - {DoctorProfile.speciality}</p>
            <button className='py-0.5 px-2 border text-xs rounded-full'>{DoctorProfile.experience}</button>
          </div>
          <div>
            <p className='flex items-center gap-1 text-sm font-medium text-neutral-800 mt-3'>About:</p>
            <p className='text-sm text-gray-600 max-w-[700px] mt-1'>{DoctorProfile.about}</p>
          </div>
          <p className='text-gray-600 font-medium mt-4'>Appointment fee : <span className='text-gray-800'>{currency} {isEdit ? <input type='number' onChange={(e) => setDoctorProfile(prev => ({ ...prev, fees: e.target.value }))} value={DoctorProfile.fees} /> : DoctorProfile.fees} </span></p>
          <div className='flex gap-2 py-2'>
            <p>Address</p>
            <p className='text-sm'>{isEdit ? <input type='text' onChange={(e) => setDoctorProfile(prev => ({ ...prev, address: { ...prev.address, line1: e.target.value } }))} value={DoctorProfile.address.line1} /> : DoctorProfile.address.line1}
              <br />{isEdit ? <input type='text' onChange={(e) => setDoctorProfile(prev => ({ ...prev, address: { ...prev.address, line2: e.target.value } }))} value={DoctorProfile.address.line2} /> : DoctorProfile.address.line2}</p>
          </div>

          <div className='flex gap-1 pt-2'>
            <input onChange={() => isEdit && setDoctorProfile(prev => ({ ...prev, available: !prev.available }))} checked={DoctorProfile.available} type="checkbox" />
            <label htmlFor="">Available</label>
          </div>


          {
            isEdit ?
              <button onClick={() => updateProfile()} className='px-4 py-1 border border-[#5f6fff] text-sm rounded-full mt-5 hover:bg-[#5f6fff] hover:text-white transition-all'>Save</button> :
              <button onClick={() => setIsEdit(true)} className='px-4 py-1 border border-[#5f6fff] text-sm rounded-full mt-5 hover:bg-[#5f6fff] hover:text-white transition-all'>Edit</button>
          }
        </div>
      </div>
    </div>
  )
}

export default DoctorProfile