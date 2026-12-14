const AnimatedBackground = () => {
	return (
		<div className="fixed inset-0 pointer-events-none" aria-hidden="true">
			<div
				className="absolute inset-0"
				style={{
					background:
						"radial-gradient(ellipse 75% 45% at 50% 0%, rgba(99, 102, 241, 0.14), transparent 70%)",
				}}
			/>
		</div>
	)
}

export default AnimatedBackground
