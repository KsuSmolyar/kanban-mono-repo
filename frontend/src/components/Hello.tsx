import { useEffect, useState } from "react";

export function Hello() {
  const [message, setMessage] = useState<string>("Загрузка...");
  // const [user, setUser] = useState<{name:string} | null>(null);

  useEffect(() => {
    fetch("/api/hello")
      .then((res) => res.json())
      .then((data) => setMessage(data.message))
      .catch((err) => setMessage("Ошибка: " + err.message));
  }, []);

  // useEffect(() => {
  //   fetch("/api/auth/me", { credentials: "include" })
  //     .then(res => res.json())
  //     .then(data => {
  //       console.log("DATA", data)
  //       if(data?.name) {
  //         setUser(data)
  //       }
  //     })
  //     .catch(() => setUser(null));
  // }, []);

  return (
    <>
      <h2>{message}</h2>
      {/* <div>{user ? `Hello, ${user.name}` : "Not logged in"}</div> */}
    </>
  )
}
