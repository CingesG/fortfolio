import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useStore } from '../store/scrollStore'
import { LAUNCH_PHASES, STAGE_SEPARATION } from '../animations/scrollTimeline'

const LERP = 0.08
const BASE_FOV = 50
const WIDE_FOV = 58
const MOBILE_FOV = 55
const MOBILE_WIDE_FOV = 62
const FOV_LERP = 0.06
const RUMBLE_START = 0.05
const RUMBLE_END = 0.35
const RUMBLE_AMOUNT = 0.028
const RUMBLE_FREQ_1 = 4
const RUMBLE_FREQ_2 = 6.5
const ORBIT_START = 0.75
const ORBIT_SPEED = 0.12
const BASE_DISTANCE = 8
const ZOOM_OUT_START = 0.95
const FINAL_DISTANCE = 14
const ZOOM_OUT_LERP = 0.04

function getCameraTargetY(progress) {
  if (progress < LAUNCH_PHASES.THRUST_BUILD_END) return -2
  if (progress < LAUNCH_PHASES.LIFTOFF_END) return -2 + ((progress - LAUNCH_PHASES.THRUST_BUILD_END) / 0.1) * 2
  return 0 + ((progress - LAUNCH_PHASES.LIFTOFF_END) / (1 - LAUNCH_PHASES.LIFTOFF_END)) * 14
}

export default function CameraRig() {
  const groupRef = useRef()
  const targetYRef = useRef(-2)
  const timeRef = useRef(0)
  const rumbleRef = useRef({ x: 0, y: 0 })
  const fovRef = useRef(BASE_FOV)
  const orbitAngleRef = useRef(0)
  const distanceRef = useRef(BASE_DISTANCE)
  const { progress } = useStore()
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  useFrame((state, delta) => {
    if (!groupRef.current) return
    timeRef.current += delta

    const targetFov = progress >= STAGE_SEPARATION ? (isMobile ? MOBILE_WIDE_FOV : WIDE_FOV) : (isMobile ? MOBILE_FOV : BASE_FOV)
    fovRef.current += (targetFov - fovRef.current) * FOV_LERP
    state.camera.fov = fovRef.current
    state.camera.updateProjectionMatrix()

    const targetY = getCameraTargetY(progress)
    targetYRef.current += (targetY - targetYRef.current) * LERP
    groupRef.current.position.y = targetYRef.current

    if (progress >= ORBIT_START) {
      orbitAngleRef.current += delta * ORBIT_SPEED
    }
    const useOrbit = progress >= ORBIT_START
    const angle = useOrbit ? orbitAngleRef.current : 0

    const targetDistance = progress >= ZOOM_OUT_START ? FINAL_DISTANCE : BASE_DISTANCE
    distanceRef.current += (targetDistance - distanceRef.current) * (progress >= ZOOM_OUT_START ? ZOOM_OUT_LERP : 0.08)

    const dist = distanceRef.current
    const camX = useOrbit ? Math.sin(angle) * dist : groupRef.current.position.x
    const camZ = useOrbit ? Math.cos(angle) * dist : BASE_DISTANCE
    const camY = groupRef.current.position.y

    state.camera.position.lerp(
      { x: camX, y: camY, z: camZ },
      LERP
    )
    state.camera.lookAt(0, targetYRef.current, 0)

    const inRumble = progress >= RUMBLE_START && progress <= RUMBLE_END
    if (inRumble) {
      const t = (progress - RUMBLE_START) / (RUMBLE_END - RUMBLE_START)
      const intensity = RUMBLE_AMOUNT * (1 - t * 0.5)
      rumbleRef.current.x = (Math.sin(timeRef.current * RUMBLE_FREQ_1) * 0.5 + Math.sin(timeRef.current * RUMBLE_FREQ_2 + 2) * 0.5) * intensity
      rumbleRef.current.y = (Math.cos(timeRef.current * RUMBLE_FREQ_1 + 1) * 0.5 + Math.cos(timeRef.current * RUMBLE_FREQ_2 * 1.3) * 0.5) * intensity
    } else {
      rumbleRef.current.x += (0 - rumbleRef.current.x) * 0.06
      rumbleRef.current.y += (0 - rumbleRef.current.y) * 0.06
    }
    state.camera.position.x += rumbleRef.current.x
    state.camera.position.y += rumbleRef.current.y
  })

  return <group ref={groupRef} />
}
