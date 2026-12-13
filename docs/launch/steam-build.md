# Steam 빌드 올리기

## 1. 빌드 받기

GitHub Actions의 "Build Windows installer" 실행 결과에서 **PetTools-Steam** 아티팩트를 내려받는다.
설치 파일이 아니라, 실행 파일(`Pet Tools.exe`)과 리소스가 든 폴더다. Steam이 설치와 업데이트를 맡으므로 이 폴더를 그대로 올린다.

## 2. SteamPipe 준비 (한 번만)

1. Steamworks에서 앱을 만들면 **App ID**와 **Depot ID**가 생긴다.
2. Steamworks SDK를 내려받아 `sdk/tools/ContentBuilder/`를 연다.
3. 이 저장소의 `tools/steam/app_build.vdf`, `depot_build.vdf`를 `ContentBuilder/scripts/`에 복사하고 `APP_ID`, `DEPOT_ID`를 바꾼다.
4. 내려받은 PetTools-Steam 폴더의 내용을 `ContentBuilder/content/`에 넣는다.

## 3. 올리기

```
builder\steamcmd.exe +login <Steamworks 계정> +run_app_build ..\scripts\app_build.vdf +quit
```

올린 뒤 Steamworks의 빌드 화면에서 그 빌드를 브랜치(default 등)에 지정한다.

## 4. Steamworks 설정에서 할 일

- 실행 옵션: 실행 파일 `Pet Tools.exe`
- 지원 OS: Windows 10, 11 (64비트)
- 클라우드 저장은 쓰지 않는다(저장 파일은 `%APPDATA%\Pet Tools\save.json`). 나중에 켤 수 있다.

## 5. 아직 안 한 것

- **DLC 확인(Steamworks SDK 연동)**: App ID가 생긴 뒤에 붙인다. 유료 친구 팩·꾸미기를 팔 때 필요하다.
- **진단 모드**: 출시판에서는 메뉴에 안 보인다. 사용자 문제를 확인할 때는 실행 옵션에 `--diagnostics`를 넣어 실행하게 한다.
