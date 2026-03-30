import './Spinner.css'

export const Spinner = ({ size = 'section' }) => {
  return <div className={`spinner spinner-${size}`} />
}
