Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("Wscript.Shell")
here = fso.GetParentFolderName(WScript.ScriptFullName)
sh.CurrentDirectory = here
logFile = here & "\start.log"

Sub Log(msg)
  Set ts = fso.OpenTextFile(logFile, 8, True)
  ts.WriteLine Now & " " & msg
  ts.Close
End Sub

Function Exists(p)
  Exists = fso.FileExists(p)
End Function

py = ""
cands = Array( _
  "C:\Program Files\Python310\python.exe", _
  "C:\Program Files\Python311\python.exe", _
  "C:\Program Files\Python312\python.exe", _
  "C:\Program Files\Python313\python.exe", _
  sh.ExpandEnvironmentStrings("%LocalAppData%") & "\Programs\Python\Python313\python.exe", _
  sh.ExpandEnvironmentStrings("%LocalAppData%") & "\Programs\Python\Python312\python.exe", _
  sh.ExpandEnvironmentStrings("%LocalAppData%") & "\Programs\Python\Python311\python.exe", _
  sh.ExpandEnvironmentStrings("%LocalAppData%") & "\Programs\Python\Python310\python.exe", _
  "C:\Python310\python.exe", _
  "C:\Python311\python.exe" _
)
For i = 0 To UBound(cands)
  If Exists(cands(i)) Then
    py = cands(i)
    Exit For
  End If
Next

Log "start-hidden.vbs begin"
If py = "" Then
  Log "Python not found, calling start.bat"
  sh.Run "cmd /c set NAV_HIDDEN=1&& call """ & here & "\start.bat""", 0, True
Else
  Log "using " & py
  sh.Run """" & py & """ -u """ & here & "\server.py""", 0, True
End If
