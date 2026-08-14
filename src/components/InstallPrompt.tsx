import React, { useEffect, useState } from 'react'

export default function InstallPrompt(){
  const [deferred, setDeferred] = useState<any>(null)
  const [visible, setVisible] = useState(false)

  useEffect(()=>{
    function handler(e: any){
      e.preventDefault()
      setDeferred(e)
      setVisible(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return ()=> window.removeEventListener('beforeinstallprompt', handler)
  },[])

  function install(){
    if(!deferred) return
    deferred.prompt()
    deferred.userChoice.then(()=> setVisible(false))
  }

  if(!visible) return null
  return (
    <div className="fixed bottom-20 right-4 bg-white p-3 border rounded shadow">
      <div className="text-sm">Install DermaPredict for quick access</div>
      <div className="mt-2 flex gap-2">
        <button onClick={install} className="bg-primary text-white p-1 rounded">Install</button>
        <button onClick={()=>setVisible(false)} className="p-1 rounded border">Dismiss</button>
      </div>
    </div>
  )
}
