import {useState} from "React"

function MyButton() {
  const [count, setCount] = useState(0)

  function handleClick() {
    setCount(count + 1)
  }

  return (
    <button onClick={handleClick}>
      Hiciste click {count} veces
    </button>
  )

}

export default function MyApp() {
  return (
    <div>
      <h1>Contador</h1>
      <MyButton />
    </div>
  )

} 